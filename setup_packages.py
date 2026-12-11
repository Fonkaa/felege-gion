import os
import subprocess
from pathlib import Path

ROOT_DIR = Path(".")

# Define package.json contents for each workspace
package_configs = {
    "backend": {
        "name": "felegegion-backend",
        "version": "1.0.0",
        "private": True,
        "scripts": {
            "start": "nest start",
            "start:dev": "nest start --watch",
            "build": "nest build",
            "test": "jest"
        },
        "dependencies": {
            "@nestjs/common": "^10.0.0",
            "@nestjs/core": "^10.0.0",
            "@nestjs/jwt": "^10.2.0",
            "@nestjs/passport": "^10.0.3",
            "@nestjs/platform-express": "^10.0.0",
            "i18next": "^23.8.0",
            "ioredis": "^5.3.2",
            "passport": "^0.7.0",
            "passport-jwt": "^4.0.1",
            "pg": "^8.11.3",
            "reflect-metadata": "^0.1.13",
            "rxjs": "^7.8.1"
        },
        "devDependencies": {
            "@nestjs/cli": "^10.0.0",
            "@nestjs/schematics": "^10.0.0",
            "@nestjs/testing": "^10.0.0",
            "@types/express": "^4.17.17",
            "@types/node": "^20.3.1",
            "@types/passport-jwt": "^3.0.9",
            "jest": "^29.5.0",
            "ts-jest": "^29.1.0",
            "ts-node": "^10.9.1",
            "typescript": "^5.1.3"
        }
    },
    "mobile-app": {
        "name": "felegegion-mobile",
        "version": "1.0.0",
        "private": True,
        "scripts": {
            "start": "react-native start",
            "android": "react-native run-android",
            "ios": "react-native run-ios"
        },
        "dependencies": {
            "@react-navigation/bottom-tabs": "^6.5.8",
            "@react-navigation/native": "^6.1.9",
            "@react-navigation/native-stack": "^6.9.17",
            "@reduxjs/toolkit": "^2.0.1",
            "axios": "^1.6.2",
            "i18next": "^23.8.0",
            "react": "18.2.0",
            "react-i18next": "^14.0.0",
            "react-native": "0.72.6",
            "react-native-maps": "^1.10.0",
            "react-native-safe-area-context": "^4.8.2",
            "react-native-screens": "^3.29.0",
            "react-redux": "^9.0.4"
        },
        "devDependencies": {
            "@babel/core": "^7.20.0",
            "@babel/preset-env": "^7.20.0",
            "@babel/runtime": "^7.20.0",
            "@tsconfig/react-native": "^3.0.0",
            "@types/react": "^18.0.24",
            "@types/react-test-renderer": "^18.0.0",
            "typescript": "^5.0.4"
        }
    },
    "admin-portal": {
        "name": "felegegion-admin",
        "version": "1.0.0",
        "private": True,
        "scripts": {
            "dev": "vite",
            "build": "tsc && vite build",
            "preview": "vite preview"
        },
        "dependencies": {
            "axios": "^1.6.2",
            "i18next": "^23.8.0",
            "lucide-react": "^0.303.0",
            "react": "^18.2.0",
            "react-dom": "^18.2.0",
            "react-i18next": "^14.0.0",
            "react-router-dom": "^6.21.1"
        },
        "devDependencies": {
            "@types/react": "^18.2.43",
            "@types/react-dom": "^18.2.17",
            "@vitejs/plugin-react": "^4.2.1",
            "autoprefixer": "^10.4.16",
            "postcss": "^8.4.32",
            "tailwindcss": "^3.4.0",
            "typescript": "^5.2.2",
            "vite": "^5.0.8"
        }
    },
    "shared": {
        "name": "felegegion-shared",
        "version": "1.0.0",
        "private": True,
        "main": "index.ts",
        "devDependencies": {
            "typescript": "^5.2.2"
        }
    }
}

import json

def generate_and_install():
    for folder, content in package_configs.items():
        folder_path = ROOT_DIR / folder
        folder_path.mkdir(parents=True, exist_ok=True)
        
        pkg_file = folder_path / "package.json"
        with open(pkg_file, "w", encoding="utf-8") as f:
            json.dump(content, f, indent=2)
        print(f"[+] Created {pkg_file}")

        # Run npm install if desired
        print(f"[*] Installing dependencies for {folder}...")
        try:
            subprocess.run(["npm", "install"], cwd=str(folder_path), shell=True, check=True)
            print(f"[✓] Successfully installed packages for {folder}\n")
        except subprocess.CalledProcessError as e:
            print(f"[!] Error running npm install in {folder}: {e}\n")

if __name__ == "__main__":
    print("[*] Generating package.json files and installing dependencies across workspace...")
    generate_and_install()
    print("[+] All packages configured and installed successfully!")