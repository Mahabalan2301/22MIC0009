#!/usr/bin/env python3
"""
Cleanup unnecessary documentation files
Run: python cleanup.py
"""

import os
import sys
from pathlib import Path

# Files to remove from frontend
FRONTEND_REMOVE = [
    "00_START_HERE_LOGGING.md",
    "START_HERE.md",
    "QUICK_SETUP.md",
    "CREATE_SERVICES.md",
    "SETUP_CHECKLIST.md",
    "SETUP_COMPLETE.md",
    "FRONTEND_SETUP.md",
    "LOGGING_FRONTEND_COMPLETE.md",
    "API_INTEGRATION_EXAMPLES.md",
    "LOGGING_INTEGRATION.md",
    "API_LOGGING_COMPLETE.md",
    "INTEGRATION_SUMMARY.md",
    "DOCUMENTATION_INDEX.md",
    "COMPLETION_REPORT.md",
    "README.md",
    "setup-frontend.bat",
]

# Files to remove from backend
BACKEND_REMOVE = [
    "00_READ_ME_FIRST.md",
    "CHECKLIST.md",
    "DATABASE_SCHEMA_REFERENCE.md",
    "DATABASE_SETUP_SUMMARY.md",
    "FINAL_SUMMARY.md",
    "INDEX.md",
    "PHASE5_COMPLETE.md",
    "PHASE5_STEPS_CDE.md",
    "PHASE5_STEP_A.md",
    "PHASE5_STEP_B.md",
    "POSTGRESQL_SETUP.md",
    "README_COMPLETE.md",
    "SCHEDULES_API.md",
    "SETUP_COMPLETE.md",
    "SRC_README.md",
    "START_HERE.md",
    "VEHICLE_CRUD.md",
    "setup-db.bat",
    "setup-db.sh",
]

# Files to remove from root
ROOT_REMOVE = [
    "GITIGNORE_SETUP_COMPLETE.md",
    "FRONTEND_LOGGING_COMPLETE.txt",
    "cleanup.bat",
]

def cleanup_directory(directory_path, files_to_remove, folder_name):
    """Remove files from a directory"""
    print(f"\n{'='*50}")
    print(f"Cleaning {folder_name}")
    print(f"{'='*50}")
    
    removed_count = 0
    for filename in files_to_remove:
        filepath = Path(directory_path) / filename
        if filepath.exists():
            try:
                filepath.unlink()
                print(f"✓ Removed: {filename}")
                removed_count += 1
            except Exception as e:
                print(f"✗ Error removing {filename}: {e}")
        else:
            print(f"- Skipped (not found): {filename}")
    
    return removed_count

def main():
    """Main cleanup function"""
    base_path = Path("C:/Users/Mahalakshmi/Desktop/22MIC0009_AFFORDMED/22MIC0009")
    
    if not base_path.exists():
        print(f"Error: Base path not found: {base_path}")
        sys.exit(1)
    
    # Change to base directory
    os.chdir(base_path)
    
    total_removed = 0
    
    # Frontend cleanup
    frontend_path = base_path / "notification_app_fe"
    total_removed += cleanup_directory(
        frontend_path, 
        FRONTEND_REMOVE, 
        "Frontend (notification_app_fe)"
    )
    
    # Backend cleanup
    backend_path = base_path / "notification_app_be"
    total_removed += cleanup_directory(
        backend_path, 
        BACKEND_REMOVE, 
        "Backend (notification_app_be)"
    )
    
    # Root cleanup
    total_removed += cleanup_directory(
        base_path, 
        ROOT_REMOVE, 
        "Root directory"
    )
    
    # Summary
    print(f"\n{'='*50}")
    print(f"CLEANUP COMPLETE!")
    print(f"{'='*50}")
    print(f"Total files removed: {total_removed}")
    print(f"\nProject structure is now clean!")
    print(f"\nRemaining files are essential project files only.")
    print(f"All documentation files have been removed.")

if __name__ == "__main__":
    main()
