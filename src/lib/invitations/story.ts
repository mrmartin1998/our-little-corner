import { z } from "zod";

const ChapterSchema = z.object({
  id: z.string().optional(),
  title: z.string().trim().min(1).max(100),
  body: z.string().trim().max(4000),
  note: z.string().trim().max(300).optional(),
  type: z.enum(["story", "memory", "reveal"]).default("story")
});

export const InvitationStorySchema = z.object({
  title: z.string().trim().min(1).max(100),
  intro: z.string().trim().min(1).max(1500),
  chapters: z.array(ChapterSchema).max(12),
  finalQuestion: z.string().trim().min(1).max(200),
  yesMessage: z.string().trim().min(1).max(800),
  talkMessage: z.string().trim().min(1).max(800),
  notNowMessage: z.string().trim().min(1).max(800)
});

export type InvitationStory = z.infer<typeof InvitationStorySchema>;

export const invitationTemplate: InvitationStory = {
  title: "A little project has a question",
  intro: "I made a small thing for you. Take your time with it.",
  chapters: [
    {
      title: "Where it began",
      body: "[Add a few words about how you became friends.]",
      type: "story"
    },
    {
      title: "The plot twist",
      body: "[Tell the part of the story that you want to share.]",
      type: "story"
    },
    {
      title: "A few favorite moments",
      body: "[Add a note or choose two to five photos, if you want.]",
      type: "memory"
    },
    {
      title: "One missing feature",
      body: "The release notes are looking good. There is still one question left to ask.",
      type: "reveal"
    }
  ],
  finalQuestion: "Will you be my girlfriend?",
  yesMessage: "I’m really glad. When you’re ready, there’s a little corner here for us to explore together.",
  talkMessage: "Of course. We can talk in person, at your pace. There is no need to answer on this page.",
  notNowMessage: "That’s completely okay. This page does not save an answer, and you can leave whenever you like."
};

export function parseInvitationStory(value: unknown): InvitationStory | null {
  const parsed = InvitationStorySchema.safeParse(value);
  return parsed.success ? parsed.data : null;
}
