import { describe, expect, it } from "vitest";
import { TABLES, allowedRole, mediaFields, mediaUrls, nextWatermark, storageObject } from "../../supabase/functions/backup-library/logic";

describe("Independent library backup", () => {
  it("includes members, books and articles after book master tables", () => {
    expect(TABLES.slice(-3)).toEqual(["members", "books", "articles"]);
    expect(TABLES.indexOf("authors")).toBeLessThan(TABLES.indexOf("books"));
  });
  it("backs up member photos, book covers and article media", () => {
    expect(mediaFields("members")).toEqual(["photo_url"]);
    expect(mediaFields("books")).toEqual(["cover_url"]);
    expect(mediaFields("articles")).toEqual(["featured_image", "content"]);
  });
  it("allows an admin in a multiple-role account but rejects members", () => {
    expect(allowedRole([{ role: "user" }, { role: "admin" }])).toBe(true);
    expect(allowedRole([{ role: "super_admin" }])).toBe(true);
    expect(allowedRole([{ role: "user" }, { role: "operator" }])).toBe(false);
  });
  it("copies inline images without treating video embeds as downloadable media", () => {
    expect(mediaUrls('<img src="https://media.example/a.jpg"><iframe src="https://youtube.com/embed/a"></iframe>', true)).toEqual(["https://media.example/a.jpg"]);
  });
  it("recognizes private source storage media without using expiring signed URLs", () => {
    expect(storageObject("https://source.example/storage/v1/object/sign/photos/member.jpg?token=secret", "https://source.example")).toEqual({ bucket: "photos", path: "member.jpg" });
    expect(storageObject("https://other.example/storage/v1/object/public/photos/member.jpg", "https://source.example")).toBeNull();
  });
  it("rechecks updates from the start of the preceding cycle, not its end", () => {
    expect(nextWatermark("2026-10-18T16:00:00.000Z")).toBe("2026-10-18T15:55:00.000Z");
  });
});