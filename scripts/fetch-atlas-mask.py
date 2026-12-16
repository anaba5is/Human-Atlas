"""Fetch only the chosen CC BY 4.0 TotalSegmentator label volume, never CT images.

Usage: python3 fetch-atlas-mask.py s1159 f path/to/output-directory
Requires Python 3.9+ and curl. The pinned ZIP central directory is fetched
by byte range. Each compressed member is checked against its zip CRC.
"""

import csv
import hashlib
import io
import re
import struct
import subprocess
import sys
import zipfile
import zlib
from pathlib import Path

REVISION = "6f14b84ecf8ad7592fd7ad06c57c26d34ee61067"
ROOT = f"https://huggingface.co/datasets/YongchengYAO/TotalSegmentator-CT-Lite/resolve/{REVISION}/"
INDEX_START, ARCHIVE_SIZE = 822480000, 822625943


def fetch(name, span=None):
    command = ["curl", "-fsSL", "--retry", "2", "--max-filesize", "4000000"]
    if span:
        command.extend(["--range", f"{span[0]}-{span[1]}"])
    return subprocess.check_output([*command, ROOT + name])


def download(case, sex, output):
    if not re.fullmatch("s[0-9]{4}", case) or sex not in ("m", "f"):
        raise ValueError("Expected an sNNNN identifier and f or m")
    metadata = fetch("meta.csv").decode("utf-8-sig").splitlines()
    subject = next(
        row
        for row in csv.DictReader(metadata, delimiter=";")
        if row["image_id"] == case
    )
    if subject["gender"] != sex or subject["pathology"] != "no_pathology":
        raise ValueError("Subject metadata mismatch")
    index = fetch("Masks.zip", (INDEX_START, ARCHIVE_SIZE - 1))
    with zipfile.ZipFile(io.BytesIO(index)) as archive:
        info = archive.getinfo(f"Masks/{case}.nii.gz")
    start = info.header_offset + INDEX_START
    block = fetch("Masks.zip", (start, start + info.compress_size + 260))
    offset = 30 + sum(struct.unpack_from("<HH", block, 26))
    if block[:4] != b"PK\x03\x04" or info.compress_type not in (0, 8):
        raise ValueError("Unexpected ZIP header")
    mask = block[offset : offset + info.compress_size]
    if info.compress_type == 8:
        mask = zlib.decompress(mask, -15)
    if zlib.crc32(mask) != info.CRC or len(mask) != info.file_size:
        raise ValueError("Damaged mask")
    output.mkdir(parents=True, exist_ok=True)
    (output / f"{case}.nii.gz").write_bytes(mask)
    print(case, sex, hashlib.sha256(mask).hexdigest())


if __name__ == "__main__":
    download(sys.argv[1], sys.argv[2], Path(sys.argv[3]))
