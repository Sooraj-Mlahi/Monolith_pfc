import { NextResponse } from "next/server";
import { leads as initialLeads } from "@/lib/mock-data";

// Global variable for temporary storage (Testing only)
let leads = [...initialLeads];

export async function GET() {
  return NextResponse.json(leads);
}

export async function POST(req) {
  try {
    const bodyText = await req.text();
    if (!bodyText) {
      return NextResponse.json({ 
        success: false, 
        error: "Empty request body" 
      }, { status: 400 });
    }

    let data;
    try {
      data = JSON.parse(bodyText);
    } catch (e) {
      console.error("Failed to parse JSON:", bodyText);
      return NextResponse.json({ 
        success: false, 
        error: "Invalid JSON format" 
      }, { status: 400 });
    }
    
    // Structure the lead based on the application's requirements
    const newLead = {
      id: `lead-${Date.now()}`,
      firstName: data.firstName || "New",
      lastName: data.lastName || "Lead",
      email: data.email || "",
      phone: data.phone || "",
      company: data.company || "N/A",
      jobTitle: data.jobTitle || "N/A",
      stageId: data.stageId || "new",
      assignedTo: data.assignedTo || null,
      source: data.source || "n8n",
      value: data.value || 0,
      probability: data.probability || 0,
      notes: data.notes || "Lead from n8n integration",
      tags: data.tags || [],
      lastContactedAt: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    leads.unshift(newLead);
    console.log("Added new lead:", newLead.firstName, newLead.lastName);
    
    return NextResponse.json({ 
      success: true, 
      message: "Lead added successfully", 
      lead: newLead 
    });
  } catch (error) {
    console.error("Unexpected error in API:", error);
    return NextResponse.json({ 
      success: false, 
      error: "Internal server error" 
    }, { status: 500 });
  }
}
