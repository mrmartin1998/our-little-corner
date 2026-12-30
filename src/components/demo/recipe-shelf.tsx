"use client";

import { ArrowLeft, ArrowRight, Check, ChefHat, Clock3, Heart, Plus, Utensils } from "lucide-react";
import { useState, type FormEvent } from "react";

import { demoRecipes, type DemoRecipe } from "@/lib/demo/data";

export function RecipeShelf() {
  const [recipes, setRecipes] = useState<DemoRecipe[]>(demoRecipes);
  const [selected, setSelected] = useState<DemoRecipe | null>(null);
  const [saved, setSaved] = useState<string[]>([]);
  const [tried, setTried] = useState<string[]>([]);
  const [checked, setChecked] = useState<string[]>([]);
  const [cooking, setCooking] = useState(false);
  const [step, setStep] = useState(0);
  const [addOpen, setAddOpen] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newIngredients, setNewIngredients] = useState("");

  function openRecipe(recipe: DemoRecipe) {
    setSelected(recipe);
    setChecked([]);
    setCooking(false);
    setStep(0);
  }

  function toggleIngredient(ingredient: string) {
    setChecked((current) => current.includes(ingredient) ? current.filter((item) => item !== ingredient) : [...current, ingredient]);
  }

  function addRecipe(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const title = newTitle.trim();
    const ingredients = newIngredients.split("\n").map((item) => item.trim()).filter(Boolean);
    if (!title || !ingredients.length) return;
    const recipe: DemoRecipe = {
      id: `preview-${Date.now()}`,
      title,
      description: "A recipe added in this preview.",
      minutes: 0,
      servings: 2,
      ingredients,
      steps: ["Put the ingredients together in your own way."],
      tag: "Your idea"
    };
    setRecipes((current) => [...current, recipe]);
    setNewTitle("");
    setNewIngredients("");
    setAddOpen(false);
  }

  if (selected) {
    return (
      <section className="recipe-detail">
        <button className="text-action" onClick={() => setSelected(null)} type="button"><ArrowLeft aria-hidden="true" size={14} /> Back to the cookbook</button>
        <div className="recipe-paper">
          <div className="recipe-detail-top"><span className="activity-tag">{selected.tag}</span><button aria-pressed={saved.includes(selected.id)} className={`heart-button${saved.includes(selected.id) ? " is-favorite" : ""}`} onClick={() => setSaved((current) => current.includes(selected.id) ? current.filter((id) => id !== selected.id) : [...current, selected.id])} type="button"><Heart aria-hidden="true" fill={saved.includes(selected.id) ? "currentColor" : "none"} size={18} /> {saved.includes(selected.id) ? "Saved" : "Save recipe"}</button></div>
          <p className="eyebrow">A small kitchen experiment</p><h2>{selected.title}</h2><p>{selected.description}</p>
          <div className="recipe-detail-meta"><span><Clock3 aria-hidden="true" size={14} /> {selected.minutes ? `${selected.minutes} minutes` : "Take your time"}</span><span>{selected.servings} servings</span>{tried.includes(selected.id) ? <span className="recipe-tried"><Check aria-hidden="true" size={13} /> Tried</span> : null}</div>
          <div className="recipe-detail-columns">
            <section className="ingredient-list"><div className="recipe-subheading"><h3>Gather these</h3><span>{checked.length}/{selected.ingredients.length}</span></div>{selected.ingredients.map((ingredient) => <label className={checked.includes(ingredient) ? "ingredient-checked" : ""} key={ingredient}><input checked={checked.includes(ingredient)} onChange={() => toggleIngredient(ingredient)} type="checkbox" /><span>{ingredient}</span></label>)}</section>
            <section className={`recipe-steps${cooking ? " is-cooking" : ""}`}><div className="recipe-subheading"><h3>{cooking ? `Step ${Math.min(step + 1, selected.steps.length)} of ${selected.steps.length}` : "A simple way"}</h3>{cooking ? <span>Cooking mode</span> : null}</div>{cooking ? <p className="cooking-step">{selected.steps[Math.min(step, selected.steps.length - 1)]}</p> : <ol>{selected.steps.map((item, index) => <li key={`${selected.id}-${index}`}>{item}</li>)}</ol>}{cooking && step < selected.steps.length - 1 ? <button className="button button-secondary" onClick={() => setStep((current) => current + 1)} type="button">Next step <ArrowRight aria-hidden="true" size={14} /></button> : null}{cooking && step === selected.steps.length - 1 ? <button className="button button-primary" onClick={() => { setTried((current) => current.includes(selected.id) ? current : [...current, selected.id]); setCooking(false); }} type="button"><Check aria-hidden="true" size={14} /> Mark as tried</button> : null}</section>
          </div>
          {!cooking ? <button className="button button-primary recipe-cook-button" onClick={() => { setCooking(true); setStep(0); }} type="button"><Utensils aria-hidden="true" size={15} /> Let’s cook</button> : null}
        </div>
      </section>
    );
  }

  return (
    <div className="recipe-shelf">
      <section className="recipe-shelf-intro"><span aria-hidden="true" className="recipe-bowl-icon"><ChefHat size={27} strokeWidth={1.5} /></span><div><p className="eyebrow">Made for experimenting</p><h2>Recipes to try together.</h2><p>Simple ideas for a good meal and an even better kitchen soundtrack.</p></div><button className="button button-secondary" onClick={() => setAddOpen((value) => !value)} type="button"><Plus aria-hidden="true" size={15} /> Add recipe</button></section>
      {addOpen ? <form className="recipe-add-form" onSubmit={addRecipe}><div className="demo-section-heading"><div><p className="eyebrow">A recipe from you</p><h2>Put it in the book.</h2></div><span>Preview only · not saved</span></div><label htmlFor="recipe-title">Recipe name</label><input id="recipe-title" maxLength={160} onChange={(event) => setNewTitle(event.target.value)} placeholder="Something you want to make" required value={newTitle} /><label htmlFor="recipe-ingredients">Ingredients (one per line)</label><textarea id="recipe-ingredients" onChange={(event) => setNewIngredients(event.target.value)} placeholder={"A handful of this\nA little of that"} required value={newIngredients} /><button className="button button-primary" type="submit">Add to this preview</button></form> : null}
      <div className="recipe-grid">{recipes.map((recipe, index) => <article className={`recipe-card recipe-tone-${index % 3}`} key={recipe.id}><div aria-hidden="true" className="recipe-card-art"><span>{index % 3 === 0 ? "✳" : index % 3 === 1 ? "◒" : "❋"}</span><small>{recipe.tag}</small></div><div className="recipe-card-copy"><div className="recipe-card-meta"><span>{recipe.minutes ? <><Clock3 aria-hidden="true" size={13} /> {recipe.minutes} min</> : "Fresh idea"}</span>{tried.includes(recipe.id) ? <span className="recipe-tried"><Check aria-hidden="true" size={13} /> Tried</span> : null}</div><h3>{recipe.title}</h3><p>{recipe.description}</p><button className="text-action" onClick={() => openRecipe(recipe)} type="button">Open recipe <ArrowRight aria-hidden="true" size={14} /></button></div></article>)}</div>
      <p className="demo-footnote">Starter recipes are generic suggestions. You can add your own in this temporary preview; nothing is stored yet.</p>
    </div>
  );
}
