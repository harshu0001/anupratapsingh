# Anu Pratap Singh - 3D Interactive Portfolio

An immersive, scroll-driven 3D portfolio built with Next.js, React, pure CSS 3D transforms, and GSAP. 

This project explores an innovative approach to web design by creating a fully 3D interactive "house" experience without relying on heavy WebGL libraries like Three.js. Instead, the entire 3D world is constructed using scalable vector graphics (SVG) for the architecture and pure CSS `transform-style: preserve-3d` for the spatial environments.

## ✨ Features

- **Cinematic 3D Scroll**: The entire experience is driven by user scrolling. The camera smoothly pushes forward, the front doors swing open, and you enter a 3D hallway leading to different rooms.
- **Pure CSS 3D Geometry**: The interior gallery is constructed mathematically using CSS perspective and 3D plane translations (`rotateY`, `translateZ`, etc.).
- **Dynamic SVG Architecture**: The exterior house facade is drawn using highly optimized, resolution-independent SVGs complete with custom brick textures, volumetric light beams, and glowing neon signs.
- **Immersive Lighting & Aesthetics**: Features a beautiful dark mode aesthetic with twinkling starfields, soft yellow street lamps, and glowing windows.
- **Performant Animations**: Powered by GSAP and `ScrollTrigger` for buttery smooth, physics-based scroll scrubbing.

## 🚀 Getting Started

First, ensure you have Node.js installed, then clone the repository and install the dependencies:

```bash
git clone https://github.com/harshu0001/anupratapsingh.git
cd anupratapsingh
npm install
```

Run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to explore the 3D portfolio.

## 🛠️ Tech Stack

- **Framework**: [Next.js 15](https://nextjs.org/) (App Router)
- **Library**: [React 19](https://react.dev/)
- **Styling**: Vanilla CSS (CSS Variables, 3D Transforms)
- **Animation**: [GSAP](https://gsap.com/) & ScrollTrigger
- **Graphics**: Raw Inline SVG

## 🎨 Design Notes

The goal was to create a highly atmospheric, "diorama-style" aesthetic. By avoiding canvas-based rendering and instead using DOM elements manipulated in CSS 3D space, the project remains highly accessible, text-searchable, and snappy on mobile devices while delivering a surprisingly deep visual experience.

---
**_Developed by Harsh Pratap Singh (Bade Bhaiya)_**

