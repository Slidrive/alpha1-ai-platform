import type { Goal, Product } from "./products";

/** Facts below were read from each maker's or store's product page on January 1, 2027. Check them again before selling. */

const SEROTONIN = "Don't take 5-HTP with antidepressants, migraine medicine, tramadol, cough medicine with dextromethorphan, St. John's wort or SAM-e. Together they can cause a dangerous reaction called serotonin syndrome. Ask your doctor or pharmacist first.";
const THINNER = "Ask your doctor first if you take a blood thinner.";
const KIDNEY = "Ask your doctor first if you have kidney disease.";
const MAG = "Ask your doctor first if you have kidney disease or take antibiotics or heart medicine.";
const NITRIC = "Ask your doctor first if you take blood pressure medicine, nitrates or erectile dysfunction medicine.";

type Own = [handle: string, title: string, label: string, price: number, goals: Goal[], tagline: string, highlights: string[], contains: string, serving?: Product["serving"], caution?: string, art?: Product["art"]];

/** Gen X line. Each one matches a real product in Supliful's catalog. Prices are placeholders until Supliful's costs are known. */
const OWN: Own[] = [
  ["gen-x-5-htp", "Gen X 5-HTP", "5-HTP 200 MG", 19, ["Sleep and calm"], "200 mg of 5-HTP a day to support emotional well-being.*", ["5-HTP", "200 mg a day", "Calcium"], "Two capsules: 5-HTP (from Griffonia seed) 200 mg, calcium 450 mg. 60 capsules. Made in USA.", { active: "5-HTP", amount: 200, unit: "mg", count: 30 }, SEROTONIN],
  ["gen-x-bcaa", "Gen X BCAA + Glutamine", "BCAA + GLUTAMINE", 29, ["Amino acids", "Strength", "Recovery"], "Branched-chain aminos and glutamine, fruit punch, to support recovery.*", ["4 g BCAA", "1 g glutamine", "Fruit punch"], "Half a scoop: BCAA 2:1:1 4,000 mg, L-glutamine 1,000 mg, vitamin B6 2.5 mg. Sweetened with sucralose and acesulfame potassium. Made in USA.", undefined, undefined, "tub"],
  ["gen-x-glutamine", "Gen X L-Glutamine", "L-GLUTAMINE", 24, ["Amino acids", "Recovery"], "Plain glutamine powder to support muscle recovery.*", ["3.15 g a scoop", "Unflavored"], "One scoop: L-glutamine 3.15 g, silicon dioxide.", undefined, undefined, "tub"],
  ["gen-x-citrulline-arginine", "Gen X Citrulline + Arginine", "CITRULLINE ARGININE", 24, ["Amino acids", "Strength"], "Two aminos people take before a workout.", ["Citrulline", "Arginine"], "L-citrulline DL-malate 400 mg, L-arginine hydrochloride 350 mg, L-arginine alpha-ketoglutarate 50 mg. 60 capsules, two a day.", undefined, NITRIC],
  ["gen-x-creatine", "Gen X Creatine", "CREATINE 5 G", 26, ["Strength"], "5 g of creatine monohydrate a serving, nothing else, to support strength.*", ["5 g a scoop", "One ingredient"], "One scoop: creatine monohydrate 5,000 mg. Made in USA.", undefined, KIDNEY, "tub"],
  ["gen-x-magnesium", "Gen X Magnesium Glycinate", "MAGNESIUM GLYCINATE", 22, ["Daily health", "Sleep and calm"], "275 mg of magnesium in the gentle glycinate form.", ["275 mg a day", "Glycinate"], "Three capsules: magnesium 275 mg (from 2,500 mg magnesium glycinate). 90 capsules. Made in USA.", { active: "Magnesium", amount: 275, unit: "mg", count: 30 }, MAG],
  ["gen-x-vitamin-d3", "Gen X Vitamin D3", "VITAMIN D3 2000 IU", 14, ["Daily health"], "2,000 IU of vitamin D3 to support bones and immune health.*", ["2,000 IU", "100 softgels"], "One softgel: vitamin D3 2,000 IU, in soybean and corn oil. 100 softgels. Contains soy. Made in USA.", { active: "Vitamin D3", amount: 2000, unit: "IU", count: 100 }],
  ["gen-x-omega-3", "Gen X Omega-3", "OMEGA-3", 22, ["Daily health"], "Fish oil with EPA and DHA to support heart health.*", ["EPA 180 mg", "DHA 120 mg"], "A serving: EPA 180 mg, DHA 120 mg, vitamin E. 100 softgels. Contains fish.", undefined, THINNER],
  ["gen-x-coq10", "Gen X CoQ10", "COQ10 200 MG", 24, ["Daily health"], "200 mg of CoQ10 in one capsule to support cell energy.*", ["200 mg", "30 days"], "One capsule: CoQ10 (ubiquinone) 200 mg. 30 capsules. Made in USA.", { active: "CoQ10", amount: 200, unit: "mg", count: 30 }, THINNER],
  ["gen-x-collagen", "Gen X Collagen", "COLLAGEN PEPTIDES", 32, ["Recovery"], "Grass-fed collagen peptides that mix into any drink.", ["One ingredient", "Grass-fed"], "Bovine hide collagen peptides. 280 g. Made in USA.", undefined, undefined, "tub"],
  ["gen-x-plant-protein", "Gen X Plant Protein", "PLANT PROTEIN", 42, ["Strength", "Recovery"], "21 g of protein a serving, chocolate, no dairy.", ["21 g protein", "No dairy"], "Fava bean protein, yeast protein, cocoa, natural flavor, sunflower lecithin, stevia. 21 g protein and 110 calories a serving.", undefined, undefined, "tub"],
  ["gen-x-hydration", "Gen X Hydration", "HYDRATION", 26, ["Recovery"], "Lemonade electrolytes with B vitamins.", ["Electrolytes", "B vitamins"], "One scoop: sodium 100 mg, potassium 200 mg, magnesium 20 mg, calcium 40 mg, B vitamins. Contains sucralose.", undefined, KIDNEY, "tub"],
];

type Name = [handle: string, brand: string, title: string, price: number, goals: Goal[], tagline: string, contains: string, match?: string, serving?: Product["serving"], caution?: string];

/** Brands people already buy. Prices are one big online store's prices on January 1, 2027. We are not an approved seller of any of them yet. */
const NAMES: Name[] = [
  ["now-5-htp", "NOW", "5-HTP 100 mg, 60 capsules", 9.99, ["Sleep and calm"], "One 100 mg capsule a day.", "5-HTP 100 mg, rice flour, hypromellose.", "gen-x-5-htp", { active: "5-HTP", amount: 100, unit: "mg", count: 60 }, SEROTONIN],
  ["now-l-theanine", "NOW", "L-Theanine 100 mg, 90 capsules", 12.11, ["Amino acids", "Sleep and calm"], "The calming amino acid found in tea.", "L-theanine 100 mg, decaffeinated green tea 250 mg.", undefined, undefined, "Ask your doctor first if you have liver disease."],
  ["now-l-tyrosine", "NOW", "L-Tyrosine 500 mg, 120 capsules", 9.99, ["Amino acids"], "Single amino acid, free form.", "L-tyrosine 500 mg.", undefined, undefined, "Ask your doctor first if you have thyroid disease or melanoma, or take an MAO inhibitor or other mood medicine."],
  ["now-amino-9", "NOW Sports", "Amino-9 Essentials powder, 330 g", 28.17, ["Amino acids", "Recovery"], "All nine essential amino acids, each amount on the label.", "Per 5.6 g: leucine 918 mg, lysine 888 mg, phenylalanine 751 mg, valine 518 mg, threonine 466 mg, isoleucine 442 mg, methionine 432 mg, histidine 319 mg, tryptophan 117 mg.", undefined, undefined, "Not for people with PKU: it contains phenylalanine."],
  ["now-bcaa", "NOW Sports", "Branched-Chain Amino Acids, 120 capsules", 15.91, ["Amino acids", "Strength"], "Leucine, isoleucine and valine in capsules.", "Per 4 capsules: BCAA 2,600 mg.", "gen-x-bcaa"],
  ["now-magnesium", "NOW", "Magnesium Glycinate, 180 tablets", 19.59, ["Daily health", "Sleep and calm"], "Magnesium in the gentle glycinate form.", "Per 2 tablets: magnesium 200 mg.", "gen-x-magnesium", { active: "Magnesium", amount: 200, unit: "mg", count: 90 }, MAG],
  ["nature-made-d3", "Nature Made", "Vitamin D3 2,000 IU, 90 softgels", 8.77, ["Daily health"], "The vitamin regular supplement users buy most, from a pharmacy name. USP verified.", "Vitamin D3 2,000 IU, soybean oil, gelatin, glycerin.", "gen-x-vitamin-d3", { active: "Vitamin D3", amount: 2000, unit: "IU", count: 90 }],
  ["now-omega-3", "NOW", "Ultra Omega-3, 90 softgels", 16.1, ["Daily health"], "Concentrated fish oil, one softgel a day.", "EPA 500 mg, DHA 250 mg. Contains fish.", "gen-x-omega-3", undefined, THINNER],
  ["nordic-ultimate-omega", "Nordic Naturals", "Ultimate Omega, 60 soft gels", 27.16, ["Daily health"], "High-strength fish oil, lemon.", "Per 2 soft gels: omega-3s 1,280 mg, with EPA 650 mg and DHA 450 mg. Contains fish.", "gen-x-omega-3", undefined, THINNER],
  ["doctors-best-coq10", "Doctor's Best", "CoQ10 100 mg with BioPerine, 120 capsules", 18.99, ["Daily health"], "CoQ10 with black pepper extract.", "CoQ10 100 mg, black pepper extract 5 mg.", "gen-x-coq10", { active: "CoQ10", amount: 100, unit: "mg", count: 120 }, THINNER],
  ["on-gold-standard-whey", "Optimum Nutrition", "Gold Standard 100% Whey, 2 lb", 64.99, ["Strength", "Recovery"], "24 g of protein a scoop, vanilla.", "Whey protein isolate, concentrate and hydrolyzed whey. 24 g protein, 120 calories. Contains milk and soy. Sweetened with acesulfame potassium and sucralose.", "gen-x-whey-protein"],
  ["on-creatine", "Optimum Nutrition", "Micronized Creatine, 300 g", 17.97, ["Strength"], "5 g of creatine monohydrate a serving, unflavored.", "Creatine monohydrate 5 g. 60 servings.", "gen-x-creatine", undefined, KIDNEY],
  ["vital-proteins-collagen", "Vital Proteins", "Collagen Peptides, 10 oz", 27, ["Recovery"], "Unflavored collagen that mixes into coffee.", "Bovine collagen peptides 20 g. 18 g protein, 70 calories.", "gen-x-collagen"],
  ["now-vitamin-c", "NOW", "C-1000, 100 capsules", 9.16, ["Daily health"], "1,000 mg of vitamin C with citrus bioflavonoids.", "Vitamin C 1,000 mg, citrus bioflavonoids 100 mg, rutin 25 mg."],
  ["now-b-50", "NOW", "B-50 complex, 100 capsules", 11.45, ["Daily health"], "The B vitamins in one capsule.", "Thiamin, riboflavin, niacinamide, B6 and pantothenic acid 50 mg each, B12 50 mcg, biotin 50 mcg, folate 680 mcg DFE.", undefined, undefined, "Biotin can throw off some blood tests. Tell your doctor you take it."],
  ["natrol-melatonin", "Natrol", "Melatonin 5 mg time release, 100 tablets", 12.38, ["Sleep and calm"], "For the occasional night sleep won't come.*", "Melatonin 5 mg, vitamin B6 10 mg.", undefined, undefined, "Don't drive after taking it. Ask your doctor first if you take blood thinners, sedatives or other medicine."],
  ["jarrow-curcumin", "Jarrow Formulas", "Curcumin 95, 60 capsules", 26.6, ["Recovery"], "Turmeric extract, 95% curcuminoids.", "Turmeric extract 500 mg.", undefined, undefined, "Ask your doctor first if you take a blood thinner or have had gallstones or a blocked bile duct."],
  ["life-extension-super-k", "Life Extension", "Super K, 90 softgels", 24, ["Daily health"], "Vitamin K1 and two forms of K2.", "K1 2,000 mcg, MK-4 1,000 mcg, MK-7 180 mcg, vitamin C 10 mg.", undefined, undefined, "Vitamin K can stop warfarin from working. Don't take it with warfarin unless your doctor says so."],
];

export const SHELF: Product[] = [
  ...OWN.map(([handle, title, label, price, goals, tagline, highlights, contains, serving, caution, art]): Product => ({
    handle, title, label, price, goals, tagline, highlights, contains, serving, caution, art: art ?? "bottle", category: "Supplements", supplier: "supliful",
  })),
  ...NAMES.map(([handle, brand, title, price, goals, tagline, contains, match, serving, caution]): Product => ({
    handle, brand, title, price, goals, tagline, contains, match, serving, caution, label: title.split(",")[0], highlights: [], art: "plain", category: "Supplements", supplier: "distributor",
  })),
];
