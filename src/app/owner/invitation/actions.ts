"use server";

import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { z } from "zod";

import { InvitationStorySchema } from "@/lib/invitations/story";
import { createInvitationToken, hashInvitationToken } from "@/lib/invitations/tokens";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export type EditorActionState = {
  status: "idle" | "success" | "error";
  message: string;
  publishedUrl?: string;
};

async function getOwnerClient() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  const { data: authData } = await supabase.auth.getUser();
  if (!authData.user) return null;

  const { data: membership } = await supabase
    .from("space_members")
    .select("space_id, role")
    .eq("user_id", authData.user.id)
    .maybeSingle();

  if (!membership || membership.role !== "owner") return null;
  return { supabase, user: authData.user };
}

function parseStoryForm(formData: FormData) {
  const raw = formData.get("story");
  if (typeof raw !== "string" || raw.length > 60000) return null;
  try {
    const parsed = InvitationStorySchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

function storyPayload(story: NonNullable<ReturnType<typeof parseStoryForm>>) {
  return {
    title: story.title,
    intro: story.intro,
    finalQuestion: story.finalQuestion,
    yesMessage: story.yesMessage,
    talkMessage: story.talkMessage,
    notNowMessage: story.notNowMessage,
    chapters: story.chapters.map((chapter, sortOrder) => ({
      sort_order: sortOrder,
      chapter_type: chapter.type,
      title: chapter.title,
      body: chapter.body,
      note: chapter.note || null
    }))
  };
}

function hasUnfilledPlaceholder(story: NonNullable<ReturnType<typeof parseStoryForm>>) {
  const copy = [story.title, story.intro, story.finalQuestion, ...story.chapters.flatMap((chapter) => [chapter.title, chapter.body, chapter.note || ""])];
  return copy.some((value) => /^\s*\[[^\]]+\]\s*$/.test(value));
}

export async function bootstrapOwnerSpace(
  _previousState: EditorActionState,
  formData: FormData
): Promise<EditorActionState> {
  const name = z.string().trim().min(1).max(80).safeParse(formData.get("name"));
  if (!name.success) return { status: "error", message: "Give your shared space a name of 1–80 characters." };

  const supabase = await createSupabaseServerClient();
  if (!supabase) return { status: "error", message: "Private sign-in is not connected yet." };
  const { data: authData } = await supabase.auth.getUser();
  if (!authData.user) return { status: "error", message: "Sign in again before setting up the space." };

  const { error } = await supabase.rpc("bootstrap_owner_space", { p_name: name.data });
  if (error) return { status: "error", message: "The private space could not be created. Please try again." };

  revalidatePath("/app");
  revalidatePath("/owner/invitation");
  return { status: "success", message: "Your private space is ready. Add the words you want to share." };
}

export async function saveStoryDraft(
  _previousState: EditorActionState,
  formData: FormData
): Promise<EditorActionState> {
  const story = parseStoryForm(formData);
  if (!story) return { status: "error", message: "Check the story fields and try again." };

  const owner = await getOwnerClient();
  if (!owner) return { status: "error", message: "Only the space owner can save this draft." };

  const { error } = await owner.supabase.rpc("save_story_draft", { p_story: storyPayload(story) });
  if (error) return { status: "error", message: "The draft could not be saved. Please try again." };

  revalidatePath("/owner/invitation");
  revalidatePath("/app");
  return { status: "success", message: "Draft saved. Your published invitation was not changed." };
}

export async function publishStoryInvitation(
  _previousState: EditorActionState,
  formData: FormData
): Promise<EditorActionState> {
  const story = parseStoryForm(formData);
  if (!story) return { status: "error", message: "Check the story fields and try again." };
  if (hasUnfilledPlaceholder(story)) {
    return { status: "error", message: "Replace or remove every bracketed placeholder before publishing." };
  }

  const daysResult = z.coerce.number().int().min(1).max(90).safeParse(formData.get("expiresDays"));
  const pinResult = z.string().max(32).optional().safeParse(formData.get("pin") || undefined);
  if (!daysResult.success) return { status: "error", message: "Choose an expiration between 1 and 90 days." };
  if (!pinResult.success || (pinResult.data && pinResult.data.length < 4)) {
    return { status: "error", message: "If you add a PIN, use at least four characters." };
  }

  const owner = await getOwnerClient();
  if (!owner) return { status: "error", message: "Only the space owner can publish this invitation." };

  const payload = storyPayload(story);
  const { error: saveError } = await owner.supabase.rpc("save_story_draft", { p_story: payload });
  if (saveError) return { status: "error", message: "The draft could not be saved, so nothing was published." };

  const token = createInvitationToken();
  const expiresAt = new Date(Date.now() + daysResult.data * 24 * 60 * 60 * 1000).toISOString();
  const { error: publishError } = await owner.supabase.rpc("publish_story_invitation", {
    p_token_hash: hashInvitationToken(token),
    p_expires_at: expiresAt,
    p_pin: pinResult.data || null
  });
  if (publishError) return { status: "error", message: "The invitation could not be published. Your draft is still saved." };

  const requestHeaders = await headers();
  const configuredUrl = process.env.NEXT_PUBLIC_APP_URL;
  const host = requestHeaders.get("x-forwarded-host") || requestHeaders.get("host");
  const protocol = requestHeaders.get("x-forwarded-proto") || "http";
  const baseUrl = configuredUrl || (host ? `${protocol}://${host}` : "http://localhost:3000");
  const publishedUrl = new URL(`/invite/${token}`, baseUrl).toString();

  revalidatePath("/owner/invitation");
  return {
    status: "success",
    message: "Invitation published. This new link replaces the previous one; save it somewhere private.",
    publishedUrl
  };
}

export async function revokeStoryInvitation(
  _previousState: EditorActionState,
  _formData: FormData
): Promise<EditorActionState> {
  void _previousState;
  void _formData;
  const owner = await getOwnerClient();
  if (!owner) return { status: "error", message: "Only the space owner can close this invitation." };

  const { data, error } = await owner.supabase.rpc("revoke_story_invitation");
  if (error || data !== true) return { status: "error", message: "There is no active invitation to close." };

  revalidatePath("/owner/invitation");
  return { status: "success", message: "The invitation link is closed. Existing story sessions can no longer open it." };
}

export async function publishJoinInvitation(
  _previousState: EditorActionState,
  formData: FormData
): Promise<EditorActionState> {
  const daysResult = z.coerce.number().int().min(1).max(90).safeParse(formData.get("expiresDays"));
  const rawEmail = formData.get("intendedEmail");
  const emailText = typeof rawEmail === "string" ? rawEmail.trim() : "";
  const emailResult = emailText
    ? z.string().email().max(254).safeParse(emailText)
    : { success: true as const, data: "" };
  if (!daysResult.success) return { status: "error", message: "Choose an expiration between 1 and 90 days." };
  if (!emailResult.success) return { status: "error", message: "Enter a valid address, or leave the field blank." };

  const owner = await getOwnerClient();
  if (!owner) return { status: "error", message: "Only the space owner can create a join link." };

  const token = createInvitationToken();
  const expiresAt = new Date(Date.now() + daysResult.data * 24 * 60 * 60 * 1000).toISOString();
  const { error } = await owner.supabase.rpc("create_join_invitation", {
    p_token_hash: hashInvitationToken(token),
    p_expires_at: expiresAt,
    p_intended_email: emailResult.data || null
  });
  if (error) return { status: "error", message: "The join link could not be created. Please try again." };

  const requestHeaders = await headers();
  const configuredUrl = process.env.NEXT_PUBLIC_APP_URL;
  const host = requestHeaders.get("x-forwarded-host") || requestHeaders.get("host");
  const protocol = requestHeaders.get("x-forwarded-proto") || "http";
  const baseUrl = configuredUrl || (host ? `${protocol}://${host}` : "http://localhost:3000");
  const publishedUrl = new URL(`/join/${token}`, baseUrl).toString();

  revalidatePath("/owner/invitation");
  return {
    status: "success",
    message: "A separate join link is ready. Save it privately; the old join link is now closed.",
    publishedUrl
  };
}

export async function revokeJoinInvitation(
  _previousState: EditorActionState,
  _formData: FormData
): Promise<EditorActionState> {
  void _previousState;
  void _formData;
  const owner = await getOwnerClient();
  if (!owner) return { status: "error", message: "Only the space owner can close this join link." };

  const { data, error } = await owner.supabase.rpc("revoke_join_invitation");
  if (error || data !== true) return { status: "error", message: "There is no active join link to close." };

  revalidatePath("/owner/invitation");
  return { status: "success", message: "The join link is closed." };
}
