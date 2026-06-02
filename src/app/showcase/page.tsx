import fs from "fs/promises";
import path from "path";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Showcase",
  description: "A multi-level project showcase for freelance, office, and personal projects.",
};

async function getProjects() {
  const dbPath = path.join(process.cwd(), "db", "tables", "projects", "data.json");
  try {
    const fileContent = await fs.readFile(dbPath, "utf-8");
    const data = JSON.parse(fileContent);
    return data.items || [];
  } catch (err) {
    return [];
  }
}

export default async function ShowcasePage() {
  const projects = await getProjects();
  
  const freelance = projects.filter((p: any) => p.category === "freelance");
  const office = projects.filter((p: any) => p.category === "office");
  const personal = projects.filter((p: any) => p.category === "personal");

  const renderSection = (title: string, items: any[]) => {
    if (items.length === 0) return null;
    return (
      <div className="mb-16">
        <h2 className="text-3xl font-bold mb-8 capitalize">{title} Projects</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((repo: any) => (
            <div key={repo.id} className="border border-neutral-200 dark:border-neutral-800 rounded-lg p-6 flex flex-col bg-white dark:bg-neutral-950 shadow-sm hover:shadow-md transition-shadow">
              <h3 className="text-xl font-bold mb-2">
                <a href={repo.html_url} target="_blank" rel="noreferrer" className="hover:underline">
                  {repo.name}
                </a>
              </h3>
              <p className="text-sm text-neutral-500 mb-4 flex-grow">{repo.description || "No description"}</p>
              <div className="flex gap-4 text-xs mt-auto pt-4 border-t border-neutral-100 dark:border-neutral-800 text-neutral-400">
                {repo.language && <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-blue-500"></span>{repo.language}</span>}
                <span>⭐ {repo.stargazers_count}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen p-8 max-w-6xl mx-auto pt-24">
      <h1 className="text-5xl font-extrabold mb-16 text-center">Project Showcase</h1>
      
      {projects.length === 0 ? (
        <p className="text-center text-neutral-500">No projects imported yet.</p>
      ) : (
        <>
          {renderSection("Working / Personal", personal)}
          {renderSection("Freelance", freelance)}
          {renderSection("Office Based", office)}
        </>
      )}
    </div>
  );
}
