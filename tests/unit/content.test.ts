import { describe, expect, test } from "vitest";
import { site } from "@/content/site";

const all = JSON.stringify(site);

describe("site content", () => {
  test("identity", () => {
    expect(site.person.name).toBe("Nishant Tubnani");
    expect(site.person.headline).toBe("AI Engineer — I build agents that act.");
    expect(site.person.email).toBe("nishanttubnani@gmail.com");
    expect(site.person.linkedin).toBe("https://www.linkedin.com/in/nishant310806");
    expect(site.person.github).toBe("https://github.com/fwnishaant");
  });

  test("no phone number anywhere", () => {
    expect(all).not.toMatch(/\+91|\b\d{10}\b|\d{5}[\s-]?\d{5}/);
  });

  test("ANTARA has the five agents in order", () => {
    expect(site.projects.antara.agents.map((a) => a.id)).toEqual([
      "intent",
      "recommend",
      "growth",
      "recovery",
      "analyst",
    ]);
    expect(site.projects.antara.context).toContain("Razorpay AI Builder Internship 2026");
  });

  test("optional links are null, never placeholders", () => {
    expect(site.projects.antara.liveUrl).toBeNull();
    expect(site.projects.medflow.liveUrl).toBeNull();
  });

  test("resume is offered as a site-hosted PDF", () => {
    expect(site.person.resumeUrl).toBe("/Nishant-Tubnani-Resume.pdf");
  });

  test("every URL is https", () => {
    const urls = all.match(/https?:\/\/[^"]+/g) ?? [];
    expect(urls.length).toBeGreaterThan(0);
    urls.forEach((u) => expect(u.startsWith("https://")).toBe(true));
  });

  test("hackathon spelled Odoo", () => {
    expect(all).toContain("Odoo Hackathon");
    expect(all).not.toContain("Oodoo");
  });

  test("nav covers all chapters except hero", () => {
    expect(site.nav.map((n) => n.id)).toEqual([
      "services",
      "antara",
      "medflow",
      "skills",
      "proof",
      "contact",
    ]);
  });

  test("four services and contact copy", () => {
    expect(site.services).toHaveLength(4);
    expect(site.contact.heading).toBe("Let's build your agent.");
    expect(site.hireLabel).toBe("Hire me");
  });
});
