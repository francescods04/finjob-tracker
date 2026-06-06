"""Diff analyzer: compares new job descriptions to existing ones
using DeepSeek to detect changes (deadline, requirements, etc.)
"""

from ai.deepseek_client import compare_job_descriptions


def analyze_changes(existing_job: dict, new_job: dict) -> dict | None:
    old_desc = existing_job.get("description", "")
    new_desc = new_job.get("description", "")
    if not old_desc or not new_desc:
        return None
    return compare_job_descriptions(old_desc, new_desc)
