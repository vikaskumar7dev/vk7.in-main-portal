"use client";

import { useEffect, useState } from "react";
import { toast } from "sonner";

interface Repo {
  id: number;
  name: string;
  description: string;
  html_url: string;
  language: string;
  stargazers_count: number;
  updated_at: string;
}

export default function ProjectImporter() {
  const [repos, setRepos] = useState<Repo[]>([]);
  const [loading, setLoading] = useState(true);
  const [importing, setImporting] = useState<number | null>(null);

  useEffect(() => {
    fetch("/api/github/repos")
      .then((res) => res.json())
      .then((data) => {
        if (data.repos) {
          // Sort by updated_at descending
          const sorted = data.repos.sort((a: Repo, b: Repo) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime());
          setRepos(sorted);
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  const handleImport = async (repo: Repo, category: string) => {
    setImporting(repo.id);
    try {
      const res = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ repo, category }),
      });
      if (res.ok) {
        toast.success(`Imported ${repo.name} as ${category} project!`);
      } else {
        toast.error("Failed to import project");
      }
    } catch (err) {
      toast.error("Error importing project");
    } finally {
      setImporting(null);
    }
  };

  if (loading) return <div className="text-center py-12">Loading repositories...</div>;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {repos.map((repo) => (
        <div key={repo.id} className="border border-neutral-200 dark:border-neutral-800 rounded-lg p-6 flex flex-col bg-white dark:bg-neutral-950 shadow-sm hover:shadow-md transition-shadow">
          <h3 className="text-xl font-bold mb-2">
            <a href={repo.html_url} target="_blank" rel="noreferrer" className="hover:underline">
              {repo.name}
            </a>
          </h3>
          <p className="text-sm text-neutral-500 mb-4 flex-grow">{repo.description || "No description"}</p>
          <div className="flex gap-4 text-xs mb-6 text-neutral-400">
            {repo.language && <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-blue-500"></span>{repo.language}</span>}
            <span>⭐ {repo.stargazers_count}</span>
          </div>
          
          <div className="flex flex-col gap-2 mt-auto pt-4 border-t border-neutral-100 dark:border-neutral-800">
            <p className="text-xs font-semibold text-neutral-400 uppercase tracking-wider">Import as</p>
            <div className="flex gap-2">
              <button 
                onClick={() => handleImport(repo, "freelance")}
                disabled={importing === repo.id}
                className="flex-1 px-2 py-1.5 bg-blue-50 text-blue-600 dark:bg-blue-500/10 dark:text-blue-400 rounded hover:bg-blue-100 dark:hover:bg-blue-500/20 transition-colors text-xs font-medium disabled:opacity-50"
              >
                Freelance
              </button>
              <button 
                onClick={() => handleImport(repo, "office")}
                disabled={importing === repo.id}
                className="flex-1 px-2 py-1.5 bg-green-50 text-green-600 dark:bg-green-500/10 dark:text-green-400 rounded hover:bg-green-100 dark:hover:bg-green-500/20 transition-colors text-xs font-medium disabled:opacity-50"
              >
                Office
              </button>
              <button 
                onClick={() => handleImport(repo, "personal")}
                disabled={importing === repo.id}
                className="flex-1 px-2 py-1.5 bg-purple-50 text-purple-600 dark:bg-purple-500/10 dark:text-purple-400 rounded hover:bg-purple-100 dark:hover:bg-purple-500/20 transition-colors text-xs font-medium disabled:opacity-50"
              >
                Personal
              </button>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
