#!/usr/bin/env python3
"""
Validate backend/app/services/district_images_manifest.json, verify local files on disk,
generate src/data/districtImages.ts, and update cover image paths in src/data/districtsData.ts.
"""

from __future__ import annotations

import hashlib
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
MANIFEST_PATH = ROOT / "backend" / "app" / "services" / "district_images_manifest.json"
TS_OUT_PATH = ROOT / "src" / "data" / "districtImages.ts"
DISTRICTS_DATA_PATH = ROOT / "src" / "data" / "districtsData.ts"


def main() -> None:
    records = json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))

    seen_paths: set[str] = set()
    seen_urls: set[str] = set()
    seen_titles: set[str] = set()
    seen_hashes: set[str] = set()
    by_district: dict[str, dict] = {}

    for rec in records:
        local_rel = rec["localImagePath"]
        local_file = ROOT / "public" / local_rel.lstrip("/")
        if not local_file.exists():
            raise RuntimeError(f"Missing local file on disk: {local_file}")

        raw = local_file.read_bytes()
        sha = hashlib.sha256(raw).hexdigest()
        if local_rel in seen_paths or rec["remoteImageUrl"] in seen_urls or rec["wikimediaTitle"] in seen_titles or sha in seen_hashes:
            raise RuntimeError(f"Duplicate image detected for {rec['id']}: {local_rel} / {rec['wikimediaTitle']}")

        seen_paths.add(local_rel)
        seen_urls.add(rec["remoteImageUrl"])
        seen_titles.add(rec["wikimediaTitle"])
        seen_hashes.add(sha)

        did = rec["districtId"]
        if did not in by_district:
            by_district[did] = {
                "districtId": did,
                "districtName": rec["districtName"],
                "cover": None,
                "attractions": [],
                "allPhotos": [],
                "totalPhotos": 0,
            }

        enriched = {
            **rec,
            "sourceName": "Wikimedia Commons",
            "sha256Hash": sha,
            "fileSizeBytes": len(raw),
        }
        bucket = by_district[did]
        if enriched["isCover"] and bucket["cover"] is None:
            bucket["cover"] = enriched
        else:
            bucket["attractions"].append(enriched)
        bucket["allPhotos"].append(enriched)
        bucket["totalPhotos"] += 1

    for bucket in by_district.values():
        if bucket["cover"] is not None:
            bucket["allPhotos"] = [bucket["cover"], *bucket["attractions"]]

    ts_header = """export interface DistrictImageEntry {
  id: string;
  districtId: string;
  districtName: string;
  attractionName: string;
  isCover: boolean;
  localImagePath: string;
  remoteImageUrl: string;
  sourceName: string;
  sourcePageUrl: string;
  wikimediaTitle: string;
  photographer: string;
  license: string;
  description: string;
  width: number;
  height: number;
  fileSizeBytes: number;
  sha256Hash: string;
  verificationStatus: 'verified' | 'missing' | string;
}

export interface DistrictImageBundle {
  districtId: string;
  districtName: string;
  cover: DistrictImageEntry | null;
  attractions: DistrictImageEntry[];
  allPhotos: DistrictImageEntry[];
  totalPhotos: number;
}

export const DISTRICT_IMAGES_BY_ID: Record<string, DistrictImageBundle> = """

    ts_footer = """;

export function getDistrictImageBundle(districtId: string): DistrictImageBundle | undefined {
  return DISTRICT_IMAGES_BY_ID[districtId];
}

export function getDistrictCoverPath(districtId: string, fallbackPath: string): string {
  return DISTRICT_IMAGES_BY_ID[districtId]?.cover?.localImagePath || fallbackPath;
}
"""
    TS_OUT_PATH.write_text(
        ts_header + json.dumps(by_district, indent=2, ensure_ascii=False) + ts_footer,
        encoding="utf-8",
    )

    # Update each district's image property in src/data/districtsData.ts to its unique verified cover path
    districts_src = DISTRICTS_DATA_PATH.read_text(encoding="utf-8")
    for did, bucket in by_district.items():
        if bucket["cover"] is None:
            continue
        cover_path = bucket["cover"]["localImagePath"]
        pattern = re.compile(
            rf"(id:\s*'{re.escape(did)}',[\s\S]*?image:\s*')([^']+)(')"
        )
        districts_src, count = pattern.subn(rf"\g<1>{cover_path}\g<3>", districts_src, count=1)
        if count != 1:
            raise RuntimeError(f"Could not update image path for district '{did}' in src/data/districtsData.ts")

    DISTRICTS_DATA_PATH.write_text(districts_src, encoding="utf-8")
    print(f"Verified {len(records)} unique images across {len(by_district)} districts and updated TS modules.")


if __name__ == "__main__":
    main()
