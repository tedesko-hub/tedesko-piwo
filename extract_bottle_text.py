#!/usr/bin/env python3
"""
Bottle text extractor using Claude Vision API.

Extracts and structures all visible text from bottle label images.
Supports local image files and URLs.

Usage:
    python extract_bottle_text.py <image_path_or_url>

Requirements:
    pip install anthropic
    export ANTHROPIC_API_KEY=your_key
"""

import sys
import base64
import mimetypes
from pathlib import Path
import anthropic


def load_image_as_base64(image_path: str) -> tuple[str, str]:
    """Load a local image file and return (base64_data, media_type)."""
    path = Path(image_path)
    media_type, _ = mimetypes.guess_type(str(path))
    if media_type is None:
        suffix = path.suffix.lower()
        media_type = {
            ".jpg": "image/jpeg",
            ".jpeg": "image/jpeg",
            ".png": "image/png",
            ".gif": "image/gif",
            ".webp": "image/webp",
        }.get(suffix, "image/jpeg")

    with open(path, "rb") as f:
        data = base64.standard_b64encode(f.read()).decode("utf-8")
    return data, media_type


def extract_text_from_bottle(image_source: str) -> str:
    """
    Extract all visible text from a bottle label image.

    Args:
        image_source: Local file path or HTTP(S) URL to the bottle image.

    Returns:
        Structured text extracted from the bottle label.
    """
    client = anthropic.Anthropic()

    is_url = image_source.startswith("http://") or image_source.startswith("https://")

    if is_url:
        image_content = {
            "type": "image",
            "source": {
                "type": "url",
                "url": image_source,
            },
        }
    else:
        image_data, media_type = load_image_as_base64(image_source)
        image_content = {
            "type": "image",
            "source": {
                "type": "base64",
                "media_type": media_type,
                "data": image_data,
            },
        }

    prompt = (
        "You are an expert at reading and transcribing text from product labels and bottles. "
        "Please extract ALL visible text from this bottle label image. "
        "Preserve the original languages and structure. "
        "Organize the output clearly with sections if the label has distinct areas "
        "(e.g., brand name, product name, description, ingredients, contact info). "
        "Do not omit any text, even partially visible text — mark uncertain parts with [?]."
    )

    with client.messages.stream(
        model="claude-opus-4-6",
        max_tokens=2048,
        thinking={"type": "adaptive"},
        messages=[
            {
                "role": "user",
                "content": [
                    image_content,
                    {"type": "text", "text": prompt},
                ],
            }
        ],
    ) as stream:
        result = stream.get_final_message()

    text_blocks = [
        block.text for block in result.content if block.type == "text"
    ]
    return "\n".join(text_blocks)


def main():
    if len(sys.argv) < 2:
        print("Usage: python extract_bottle_text.py <image_path_or_url>")
        print("\nExample:")
        print("  python extract_bottle_text.py bottle.jpg")
        print("  python extract_bottle_text.py https://example.com/bottle.png")
        sys.exit(1)

    image_source = sys.argv[1]

    print(f"Extracting text from: {image_source}\n")
    print("=" * 60)

    extracted = extract_text_from_bottle(image_source)
    print(extracted)

    print("=" * 60)
    return extracted


if __name__ == "__main__":
    main()
