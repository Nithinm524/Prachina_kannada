import json
import os
import subprocess
import urllib.parse
import urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_DIR = os.path.join(ROOT, "public", "assets", "videos")
os.makedirs(OUT_DIR, exist_ok=True)

USER_AGENT = "PrachinaKannadaApp/1.0 (https://prachinakannada.org; contact@prachinakannada.org)"

# Curated verified Wikimedia Commons videos across Karnataka themes
# Format: (output_slug, commons_file_title, seek_seconds, duration_seconds, theme)
VIDEO_SPECS = [
    ("hampi_heritage", "File:Destination - Hampi - India.webm", 2, 8, "hampi"),
    ("yakshagana_dance", "File:Yakshagana - Rakshasa Vesha - Sri Idagunji Mahaganapati Yakshagana Mandali, Keremane.webm", 18, 8, "culture"),
    ("dollu_kunitha", "File:Dollu Kunitha - Karnataka Folk Art3.webm", 25, 8, "culture"),
    ("mysore_dasara", "File:ಮೈಸೂರು ದಸರಾ (Mysore Dasara) 2019 (1).webm", 15, 8, "culture"),
    ("dasara_procession", "File:ಮೈಸೂರು ದಸರಾ 2018 ಜಂಬೂ ಸವಾರಿ ಮೆರವಣಿಗೆ (Mysore Dasara Elephant Procession).ogg", 120, 8, "culture"),
    ("kodava_culture", "File:Kodava Culture Video-03.webm", 20, 8, "culture"),
    ("kr_market_bengaluru", "File:KR Market in Bangalore, 2011.webm", 0, 8, "people"),
    ("kambala_race", "File:Bangalore Kambala, November 2023 (01).ogg", 0, 8, "culture"),
    ("vande_bharat_aerial", "File:Visakhapatnam Bhubaneswar Vande Bharat Express aerial video.webm", 2, 8, "railways"),
    ("intercity_river_bridge", "File:Crossing Bharathapuzha River On ERS-BAN Intercity.webm", 10, 8, "railways"),
    ("mysuru_rail_train", "File:Train Ride at Mysuru Rail Museum VID20240125135937.webm", 4, 8, "railways"),
    ("namma_metro_moving", "File:Namma metro transit (2024).webm", 2, 8, "railways"),
    ("ksrtc_davanagere", "File:Davanagere KSRTC Bus Station, Karnataka.webm", 12, 8, "roads"),
    ("ksrtc_tumakuru", "File:KSRTC Bus Station TUMAKURU, Karnataka.webm", 25, 8, "roads"),
    ("hubli_dharwad_brts", "File:India's Number one BRTS Bus Service Hubli to Dharwad Karnataka.webm", 30, 8, "roads"),
    ("bmtc_bengaluru", "File:Shivaji Nagar Bus Station Bangalore - St. Marys Basilica - Cubbon Park.webm", 15, 8, "roads"),
    ("mysore_expressway", "File:Mysore expressway 2023.webm", 10, 8, "roads"),
    ("abbey_falls_coorg", "File:Abbi falls.webm", 5, 8, "nature"),
    ("coorg_coffee", "File:Ripen coffee fruits, Kodagu, Karnataka.webm", 4, 8, "nature"),
    ("badami_caves", "File:Badami (41).webm", 25, 8, "heritage"),
    ("bengaluru_traffic_life", "File:Banashankari traffic circle, Banashankari, Bangalore (2024) 01.ogg", 2, 8, "modern"),
    ("lalbagh_flower_show", "File:Indian Independence day celebration 216th flower show 2024, Lalbagh, Bangalore 04.ogg", 2, 8, "modern"),
]

PHOTO_SPECS = [
    ("flag_kannada.png", "File:Flag of Kannada.png"),
    ("flag_karnataka.jpg", "File:Flag of Karnataka.jpg"),
    ("kannada_rajyotsava.jpg", "File:Kannada Rajyotsava.jpg"),
    ("veeragase.jpg", "File:Veeragaase 06.JPG"),
    ("vande_bharat_dharwad.jpg", "File:KSR Bengaluru - Dharwad Vande Bharat Express.jpg"),
    ("vande_bharat_mysuru.jpg", "File:Vande Bharat Express train arriving at Mysuru Jn (MYS-1).jpg"),
    ("karnataka_express.jpg", "File:Karnataka Express with LHB coaches.jpg"),
    ("ksrtc_airavat.jpg", "File:KSRTC-Airavat-Club-Class-Volvo-B9R.jpg"),
    ("ksrtc_ambaari.png", "File:KSRTC Karnataka Ambaari Utsav.png"),
]


def query_commons(titles):
    results = {}
    for i in range(0, len(titles), 10):
        batch = titles[i : i + 10]
        url = "https://commons.wikimedia.org/w/api.php?" + urllib.parse.urlencode(
            {
                "action": "query",
                "titles": "|".join(batch),
                "prop": "videoinfo|imageinfo",
                "viprop": "url|size|mime|derivatives|extmetadata",
                "iiprop": "url|size|mime|extmetadata",
                "format": "json",
            }
        )
        req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
        with urllib.request.urlopen(req, timeout=30) as resp:
            data = json.loads(resp.read().decode("utf-8"))
        for _, page in data.get("query", {}).get("pages", {}).items():
            if "missing" in page:
                print(f"MISSING on Commons: {page.get('title')}")
                continue
            results[page["title"]] = page
    return results


def pick_best_stream(page):
    vi = (page.get("videoinfo") or page.get("imageinfo") or [{}])[0]
    derivs = vi.get("derivatives") or []
    # Prefer 1080p or 720p or 480p vp9.webm derivative for reliable fast ffmpeg range streaming
    webm_derivs = [
        d for d in derivs if isinstance(d, dict) and "webm" in str(d.get("type", "")) and d.get("src")
    ]
    # Sort descending by height up to 1080
    webm_derivs.sort(key=lambda d: int(d.get("height") or 0), reverse=True)
    for target_min in (720, 480, 0):
        for d in webm_derivs:
            h = int(d.get("height") or 0)
            if target_min <= h <= 1080:
                return d["src"]
    return vi.get("url")


def strip_html(s):
    import re
    return re.sub(r"<[^>]+>", "", s or "").strip()


def extract_meta(page):
    vi = (page.get("videoinfo") or page.get("imageinfo") or [{}])[0]
    ext = vi.get("extmetadata") or {}
    artist = strip_html(ext.get("Artist", {}).get("value", "")) or "Wikimedia Commons Contributor"
    if len(artist) > 70:
        artist = artist[:67] + "..."
    lic = strip_html(ext.get("LicenseShortName", {}).get("value", "")) or "CC BY-SA"
    title = page.get("title", "")
    source_url = "https://commons.wikimedia.org/wiki/" + urllib.parse.quote(title.replace(" ", "_"))
    return {"artist": artist, "license": lic, "sourceUrl": source_url, "title": title}


def pick_streams(page):
    vi = (page.get("videoinfo") or page.get("imageinfo") or [{}])[0]
    derivs = vi.get("derivatives") or []
    webm_derivs = [
        d for d in derivs if isinstance(d, dict) and "webm" in str(d.get("type", "")) and d.get("src")
    ]
    # Prefer 720p/1080p first, then 480p (much smaller, single-pass fast download/seek), then original
    webm_derivs.sort(key=lambda d: int(d.get("height") or 0), reverse=True)
    ordered = []
    for d in webm_derivs:
        h = int(d.get("height") or 0)
        if 480 <= h <= 1080:
            ordered.append(d["src"])
    if vi.get("url"):
        ordered.append(vi["url"])
    return ordered


def process_video(item, pages):
    import time
    slug, title, seek, dur, theme = item
    page = pages.get(title)
    if not page:
        print(f"SKIP missing video {slug}: {title}")
        return None
    streams = pick_streams(page)
    mp4_path = os.path.join(OUT_DIR, f"{slug}.mp4")
    jpg_path = os.path.join(OUT_DIR, f"{slug}.jpg")
    meta = extract_meta(page)

    if not os.path.exists(mp4_path) or os.path.getsize(mp4_path) < 15000:
        vi = (page.get("videoinfo") or [{}])[0]
        total_dur = float(vi.get("duration") or 0)
        candidate_streams = list(streams)
        if total_dur > 80 and len(candidate_streams) >= 2:
            candidate_streams = [s for s in candidate_streams if "480p" in s] + [s for s in candidate_streams if "480p" not in s]

        success = False
        for attempt_idx, stream_url in enumerate(candidate_streams[:2]):
            tmp_in = f"/tmp/pk_vid_{slug}.webm"
            try:
                if attempt_idx > 0:
                    time.sleep(5)
                print(f"[{slug}] Downloading {stream_url[:80]}...")
                req = urllib.request.Request(stream_url, headers={"User-Agent": USER_AGENT})
                # For very long videos (>120s), cap download at ~14 MB and seek from 2s so ffmpeg never needs HTTP range bursts
                effective_seek = 2 if total_dur > 120 else min(seek, max(0, int(total_dur) - dur - 1))
                max_bytes = 18 * 1024 * 1024 if total_dur > 120 else 45 * 1024 * 1024
                with urllib.request.urlopen(req, timeout=60) as resp, open(tmp_in, "wb") as out_f:
                    downloaded = 0
                    while downloaded < max_bytes:
                        chunk = resp.read(256 * 1024)
                        if not chunk:
                            break
                        out_f.write(chunk)
                        downloaded += len(chunk)
                print(f"  downloaded {round(downloaded/1024/1024, 2)} MB, transcoding (seek={effective_seek}s)...")
                cmd = [
                    "ffmpeg",
                    "-y",
                    "-ss",
                    str(effective_seek),
                    "-i",
                    tmp_in,
                    "-t",
                    str(dur),
                    "-an",
                    "-vf",
                    "scale='min(1280,iw)':-2,setsar=1,fps=30",
                    "-c:v",
                    "libx264",
                    "-preset",
                    "fast",
                    "-crf",
                    "23",
                    "-pix_fmt",
                    "yuv420p",
                    "-movflags",
                    "+faststart",
                    mp4_path,
                ]
                res = subprocess.run(cmd, capture_output=True, text=True, timeout=90)
                if res.returncode == 0 and os.path.exists(mp4_path) and os.path.getsize(mp4_path) >= 15000:
                    success = True
                    break
                print(f"  WARN local ffmpeg failed for {slug}: {(res.stderr or '')[-200:]}")
                if os.path.exists(mp4_path):
                    os.remove(mp4_path)
            except Exception as e:
                print(f"  WARN download attempt {attempt_idx+1} failed for {slug}: {e}")
                if "429" in str(e):
                    time.sleep(10)
            finally:
                if os.path.exists(tmp_in):
                    os.remove(tmp_in)
        if not success:
            return None

    if not os.path.exists(jpg_path) or os.path.getsize(jpg_path) < 5000:
        subprocess.run(
            [
                "ffmpeg",
                "-y",
                "-ss",
                "2",
                "-i",
                mp4_path,
                "-vframes",
                "1",
                "-q:v",
                "3",
                jpg_path,
            ],
            capture_output=True,
            timeout=30,
        )

    probe = subprocess.run(
        [
            "ffprobe",
            "-v",
            "error",
            "-select_streams",
            "v:0",
            "-show_entries",
            "stream=width,height,duration",
            "-of",
            "json",
            mp4_path,
        ],
        capture_output=True,
        text=True,
    )
    pinfo = json.loads(probe.stdout or "{}").get("streams", [{}])[0]
    size_kb = round(os.path.getsize(mp4_path) / 1024, 1)
    print(f"  OK {slug}.mp4 ({pinfo.get('width')}x{pinfo.get('height')}, {pinfo.get('duration')}s, {size_kb} KB)")
    return slug, {
        **meta,
        "theme": theme,
        "videoPath": f"/assets/videos/{slug}.mp4",
        "posterPath": f"/assets/videos/{slug}.jpg",
        "width": pinfo.get("width"),
        "height": pinfo.get("height"),
        "duration": pinfo.get("duration"),
        "sizeKb": size_kb,
    }


def main():
    import argparse
    import time

    parser = argparse.ArgumentParser()
    parser.add_argument("--start", type=int, default=0)
    parser.add_argument("--end", type=int, default=len(VIDEO_SPECS))
    parser.add_argument("--skip-photos", action="store_true")
    args = parser.parse_args()

    manifest_path = os.path.join(OUT_DIR, "manifest.json")
    manifest = {"videos": {}, "photos": {}}
    if os.path.exists(manifest_path):
        with open(manifest_path, "r", encoding="utf-8") as f:
            manifest = json.load(f)

    slice_videos = VIDEO_SPECS[args.start : args.end]
    all_titles = [t for _, t, _, _, _ in slice_videos]
    if not args.skip_photos:
        all_titles += [t for _, t in PHOTO_SPECS]
    pages = query_commons(all_titles)

    for idx, it in enumerate(slice_videos):
        slug = it[0]
        already = os.path.exists(os.path.join(OUT_DIR, f"{slug}.mp4"))
        res = process_video(it, pages)
        if res:
            s, entry = res
            manifest["videos"][s] = entry
            with open(manifest_path, "w", encoding="utf-8") as f:
                json.dump(manifest, f, indent=2, ensure_ascii=False)
        if not already and idx < len(slice_videos) - 1:
            time.sleep(3.5)

    if not args.skip_photos:
        for fname, title in PHOTO_SPECS:
            page = pages.get(title)
            if not page:
                print(f"SKIP missing photo {fname}: {title}")
                continue
            vi = (page.get("imageinfo") or page.get("videoinfo") or [{}])[0]
            url = vi.get("url")
            out_path = os.path.join(OUT_DIR, fname)
            if not os.path.exists(out_path) or os.path.getsize(out_path) < 5000:
                req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
                with urllib.request.urlopen(req, timeout=30) as resp:
                    with open(out_path, "wb") as f:
                        f.write(resp.read())
            size_kb = round(os.path.getsize(out_path) / 1024, 1)
            print(f"  OK photo {fname} ({size_kb} KB)")
            manifest["photos"][fname] = {
                **extract_meta(page),
                "path": f"/assets/videos/{fname}",
                "sizeKb": size_kb,
            }

    with open(manifest_path, "w", encoding="utf-8") as f:
        json.dump(manifest, f, indent=2, ensure_ascii=False)
    print(f"DONE! Total Videos: {len(manifest['videos'])}, Total Photos: {len(manifest['photos'])}")


if __name__ == "__main__":
    main()
