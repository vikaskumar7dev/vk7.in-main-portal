import { NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";
import { auth } from "../../../../../auth";

export async function POST(req: Request) {
  try {
    const session = await auth();
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { repo, category } = await req.json();

    if (!repo || !category) {
      return NextResponse.json({ error: "Missing repo or category" }, { status: 400 });
    }

    const dbPath = path.join(process.cwd(), "db", "tables", "projects", "data.json");
    let data: { items: any[] } = { items: [] };
    
    try {
      const fileContent = await fs.readFile(dbPath, "utf-8");
      data = JSON.parse(fileContent);
    } catch (err) {
      // File might not exist, we'll create it
    }

    // Check if project already exists
    const existingIndex = data.items.findIndex((item: any) => item.id === repo.id);
    const newProject = {
      ...repo,
      category,
      importedAt: new Date().toISOString(),
    };

    if (existingIndex > -1) {
      data.items[existingIndex] = newProject;
    } else {
      data.items.push(newProject);
    }

    await fs.writeFile(dbPath, JSON.stringify(data, null, 2), "utf-8");

    return NextResponse.json({ success: true, project: newProject });
  } catch (error: any) {
    console.error("Failed to import project", error);
    return NextResponse.json({ error: "Failed to import project" }, { status: 500 });
  }
}

export async function GET() {
  try {
    const dbPath = path.join(process.cwd(), "db", "tables", "projects", "data.json");
    let data: { items: any[] } = { items: [] };
    
    try {
      const fileContent = await fs.readFile(dbPath, "utf-8");
      data = JSON.parse(fileContent);
    } catch (err) {
      // File might not exist
    }

    return NextResponse.json(data);
  } catch (error: any) {
    console.error("Failed to fetch projects", error);
    return NextResponse.json({ error: "Failed to fetch projects" }, { status: 500 });
  }
}
