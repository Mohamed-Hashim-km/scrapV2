import { referenceDocument } from "@/lib/reference";

export const dynamic = "force-static";

export function GET() {
  return referenceDocument("license");
}
