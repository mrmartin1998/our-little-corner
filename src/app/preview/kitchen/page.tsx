import type { Metadata } from "next";

import { RecipeShelf } from "@/components/demo/recipe-shelf";

export const metadata: Metadata = { title: "Our kitchen" };

export default function PreviewKitchenPage() {
  return (
    <div className="demo-page">
      <header className="demo-page-heading"><div><p className="eyebrow">A little flour, a little music</p><h1>Our kitchen.</h1><p>A shared recipe shelf for things you want to make, taste, and try again.</p></div></header>
      <RecipeShelf />
    </div>
  );
}
