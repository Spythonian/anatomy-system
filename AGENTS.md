# HUMAN ANATOMY EXPLORER
## Project Instructions & Engineering Guidelines

**Document:** AGENTS.md  
**Project:** Human Anatomy Explorer  
**Document Type:** Master AI Coding Agent Instructions  
**Status:** Initial Project Definition  
**Primary Framework:** Next.js + TypeScript + Three.js

---

# 1. PROJECT OVERVIEW

## 1.1 Project Name

Human Anatomy Explorer

The project name is provisional and can be changed later without affecting the architecture.

## 1.2 Project Description

Human Anatomy Explorer is an interactive, web-based 3D human anatomy learning platform designed to help medical practitioners, medical students, healthcare professionals, educators, researchers and anyone interested in understanding the human body.

The application provides an interactive environment where users can explore the human body, understand its anatomical systems, examine individual organs, investigate internal structures, and gradually explore the biological hierarchy down to tissues, cells and cellular components.

The primary experience revolves around a realistic, interactive 3D human body.

Users should be able to:
- View and interact with a complete human body.
- Explore individual anatomical systems.
- Select and examine individual organs.
- Rotate and zoom into anatomical structures.
- Show and hide anatomical layers.
- Perform virtual anatomical dissection.
- Explore the internal structures of organs.
- View anatomical descriptions and explanations.
- Explore tissues, cells and organelles.
- Understand relationships between anatomical structures.

The application must make learning anatomy visually engaging, intuitive and accessible.

## 1.3 Product Vision

Build a comprehensive digital human anatomy explorer that makes understanding the human body easier through interactive 3D visualization.

The long-term ambition is to provide an educational resource covering the human body from the organism level down to microscopic biological structures.

However, development must remain incremental.

Do not attempt to implement every possible anatomical feature in the first release.

## 1.4 Core Product Philosophy

Follow these principles throughout development:

1. Simple by default.
2. Powerful through interaction.
3. Anatomically accurate.
4. Visually engaging.
5. Performance-conscious.
6. Easy to navigate.
7. Expandable without unnecessary complexity.

The application should prioritize the learning experience over technical sophistication.

Avoid introducing features, abstractions, dependencies or infrastructure that do not directly contribute to the product.

---

# 2. PRODUCT OBJECTIVES

The application has five major objectives.

### Objective 1: Whole-body exploration

Allow users to explore the human body through a complete interactive 3D model.

### Objective 2: Anatomical system exploration

Allow users to examine individual body systems and understand how their structures relate to one another.

### Objective 3: Organ exploration

Allow users to select individual organs, examine their external and internal anatomy, and understand their functions.

### Objective 4: Virtual dissection

Provide an interactive environment where users can reveal anatomical layers and examine underlying structures.

### Objective 5: Microscopic exploration

Gradually expand the application to cover tissues, cells and cellular components.

---

# 3. TARGET USERS

The platform is designed for:

- Medical students.
- Medical practitioners.
- Doctors.
- Nurses.
- Physiotherapists.
- Biomedical science students.
- Anatomy and physiology students.
- Medical educators.
- Healthcare researchers.
- General learners.

The interface must be accessible to beginners while providing sufficiently detailed information for advanced learners.

Use clear explanations and standard anatomical terminology.

Where necessary, explain medical terminology rather than assuming every user has an advanced medical background.

---

# 4. TECHNOLOGY STACK

Use the following technologies.

Do not introduce alternative frameworks without a strong technical justification.

## 4.1 Frontend

- Next.js
- React
- TypeScript
- Tailwind CSS
- Shadcn UI

Use the Next.js App Router.

Use TypeScript throughout the application.

Prefer reusable React components and maintain clear separation between interface components and 3D rendering logic.

## 4.2 3D Rendering

Primary technologies:

- Three.js
- React Three Fiber
- Drei

Three.js is the underlying rendering engine.

React Three Fiber provides React integration.

Drei provides reusable 3D utilities and helpers.

Use Three.js directly when a specialized rendering requirement cannot be handled cleanly through React Three Fiber.

Do not duplicate functionality already available in these libraries.

## 4.3 State Management

Use Zustand for shared application and 3D interaction state.

Examples include:

- Currently selected anatomical structure.
- Active anatomical system.
- Visible anatomical layers.
- Current exploration mode.
- Dissection state.
- Camera configuration.

Avoid unnecessary global state.

Use local React state for isolated component interactions.

## 4.4 Animation

Use GSAP or Framer Motion where appropriate.

Prefer Three.js animation capabilities for 3D object animation.

Do not introduce animations merely for decoration.

## 4.5 Data Storage

For the initial release, use structured TypeScript and JSON data files.

Store anatomical information separately from presentation components.

The initial application does not require:
- A dedicated backend.
- PostgreSQL.
- Redis.
- Microservices.
- Authentication.
- Complex content management infrastructure.

Introduce backend infrastructure only when actual product requirements justify it.

## 4.6 3D Asset Management

Use:

- Blender for 3D model preparation and editing.
- GLB/glTF as the primary 3D asset format.
- Draco for geometry compression where appropriate.
- Meshopt for geometry optimization.
- KTX2 for optimized textures.

Use lazy loading and progressive asset loading.

---

# 5. APPLICATION STRUCTURE

The application should have one primary exploration environment.

Avoid creating separate applications for individual anatomical systems.

## 5.1 Main Application Layout

The primary interface should contain three main areas.

### Left Panel: Anatomical Navigation

Responsibilities:

- Display anatomical systems.
- Display anatomical structure hierarchy.
- Allow users to select body systems.
- Allow users to select organs and structures.
- Provide access to exploration modes.

### Centre: 3D Visualization

This is the most important part of the application.

Responsibilities:

- Render the human body.
- Display selected anatomical structures.
- Support rotation and zooming.
- Support anatomical selection.
- Support layer visibility.
- Support dissection.
- Display anatomical hotspots and labels.

The 3D visualization should receive the greatest visual emphasis.

### Right Panel: Anatomical Information

Display information about the currently selected structure.

Depending on the selected structure, provide:

- Name.
- Scientific name.
- Overview.
- Anatomical location.
- Structure.
- Functions.
- Related structures.
- Clinical relevance.
- Related conditions.
- References.

Keep the information readable and organized.

Do not overload the interface with unnecessary information.

## 5.2 Main Navigation

Keep the main navigation minimal.

Suggested navigation:

- Explore.
- Body Systems.
- Organs.
- Dissection.
- Microscopic View.

These should lead into the same underlying exploration environment wherever practical.

---

# 6. ANATOMICAL EXPLORATION MODES

The application should support four major exploration modes.

## 6.1 Whole-body Exploration

This is the default application experience.

Users should be able to:

- View the human body.
- Rotate the model.
- Zoom in and out.
- Change camera perspective.
- Select anatomical structures.
- Show and hide anatomical systems.
- Reset the camera.
- Return to the complete body view.

The initial model should provide an understandable representation of the major anatomical systems.

## 6.2 Organ Exploration

When a user selects an organ, provide a focused examination experience.

For example, selecting the heart should:

1. Highlight the heart in the human body.
2. Provide an option to focus the camera on it.
3. Load the detailed heart model.
4. Display anatomical information.
5. Allow users to rotate and zoom.
6. Display interactive anatomical hotspots.
7. Allow users to explore internal structures where available.

The organ exploration interface should be reusable across all supported organs.

## 6.3 Virtual Dissection

Dissection is a core product feature.

Users should be able to reveal underlying anatomical structures through interactive controls.

Examples:

- Hide the skin to expose underlying structures.
- Hide superficial muscles to expose deeper muscles.
- Reveal bones beneath the muscular system.
- Expose internal organs.
- Examine individual organs through cutaway models.

Dissection must operate on properly prepared anatomical assets.

Do not assume that hiding an entire object is equivalent to anatomically dissecting it.

Where an asset contains separate anatomical layers, control their visibility independently.

Where more detailed dissection is required, use dedicated prepared models or mesh components.

Provide:

- Hide/show controls.
- Reset dissection.
- Layer visibility controls.
- Selected structure highlighting.

Keep the interaction intuitive.

## 6.4 Microscopic Exploration

This feature will be introduced progressively.

Users should eventually be able to explore:

- Epithelial tissue.
- Connective tissue.
- Muscle tissue.
- Nervous tissue.
- Different human cell types.
- Cell membranes.
- Nuclei.
- Mitochondria.
- Ribosomes.
- Endoplasmic reticulum.
- Golgi apparatus.
- Other cellular structures.

Allow navigation between related biological levels.

For example:

Heart → Cardiac muscle tissue → Cardiomyocyte → Cellular structures.

Do not attempt to create microscopic models before the main anatomical exploration experience is functional.

---

# 7. HUMAN ANATOMICAL SYSTEMS

The application should progressively cover the major human body systems.

Initial anatomical systems:

1. Skeletal system.
2. Muscular system.
3. Nervous system.
4. Cardiovascular system.
5. Respiratory system.
6. Digestive system.
7. Urinary system.
8. Reproductive system.
9. Endocrine system.
10. Lymphatic and immune systems.
11. Integumentary system.

Each system should contain its associated anatomical structures.

For every structure, provide:

- Anatomical name.
- Common name where applicable.
- Description.
- Location.
- Function.
- Parent structure.
- Related structures.
- Associated anatomical system.
- Available 3D asset.
- Relevant educational information.

Do not invent anatomical relationships.

Use scientifically established anatomical references.

---

# 8. ANATOMICAL DATA ORGANIZATION

The application must use a consistent structure for anatomical information.

Avoid hardcoding anatomical descriptions inside React components.

Organize anatomical information in dedicated data files.

Suggested hierarchy:

Human Body
- Body Systems
  - Organs
    - Anatomical Structures
      - Tissues
        - Cells
          - Organelles

Example:

Cardiovascular System
- Heart
  - External Anatomy
  - Internal Anatomy
    - Right Atrium
    - Left Atrium
    - Right Ventricle
    - Left Ventricle
    - Heart Valves
  - Cardiac Muscle Tissue
    - Cardiomyocytes
      - Cellular Components

This hierarchy should support navigation and discovery.

Important: Biological relationships are not always strictly hierarchical. Structures can belong to multiple systems and have multiple relationships.

Use explicit relationships rather than assuming every structure has only one parent.

Every anatomical structure must have a stable, unique identifier.

Suggested structure:

```typescript
interface AnatomicalStructure {
  id: string;
  name: string;
  scientificName?: string;
  description: string;
  type: "system" | "organ" | "structure" | "tissue" | "cell" | "organelle";

  parentIds: string[];
  relatedStructureIds: string[];

  systemIds: string[];

  modelUrl?: string;
  thumbnailUrl?: string;

  functions: string[];
  location?: string;

  children?: string[];
}
```

Adapt the schema when necessary, but keep it simple and consistent.

Do not introduce a complicated data architecture without justification.

---

# 9. 3D ASSET REQUIREMENTS

The quality and preparation of anatomical models are critical.

Every model should be prepared for its intended educational purpose.

## 9.1 Model Requirements

Where possible, models should:

- Have accurate anatomical proportions.
- Have clean geometry.
- Use appropriate materials.
- Have meaningful mesh names.
- Support independent anatomical selection.
- Support layer visibility.
- Have optimized polygon counts.
- Use optimized textures.
- Be available in GLB/glTF format.

## 9.2 Model Loading

Do not load every 3D model when the application starts.

Use progressive loading.

Example:

Application opens:
- Load the primary human body model.

User selects cardiovascular system:
- Load cardiovascular assets.

User selects heart:
- Load the detailed heart model.

User enters microscopic exploration:
- Load the relevant tissue and cell models.

Use appropriate loading indicators.

Avoid blocking the entire interface while loading a model.

## 9.3 Model Optimization

Optimize all assets before production.

Use:

- Geometry compression.
- Texture compression.
- Polygon reduction where appropriate.
- Level of detail.
- Instanced meshes for repeated geometry where suitable.
- Lazy loading.
- Resource disposal when assets are no longer needed.

Do not sacrifice anatomical accuracy for compression.

---

# 10. 3D INTERACTION REQUIREMENTS

The application should support the following interactions.

### Camera Controls

- Rotate.
- Zoom.
- Pan.
- Reset view.
- Focus selected structure.
- Front view.
- Back view.
- Left view.
- Right view.

### Object Selection

When a user clicks an anatomical structure:

- Identify the selected object.
- Resolve its anatomical identifier.
- Highlight the selected object.
- Display its information.
- Provide access to related structures.

### Layer Controls

Allow users to show or hide available anatomical layers.

### Hotspots

Provide interactive markers on organs and structures.

Selecting a hotspot should display relevant anatomical information.

### Visual Feedback

Selected objects should be visually distinguishable.

Avoid excessive glow, animations or distracting effects.

The primary objective is anatomical clarity.

---

# 11. USER EXPERIENCE AND DESIGN GUIDELINES

The application should feel like a modern scientific learning tool.

Design principles:

- Clean.
- Minimal.
- Professional.
- Modern.
- Interactive.
- Visually immersive.
- Easy to understand.

The 3D human body must remain the centre of attention.

Use a dark visual theme as the initial design direction, with sufficient contrast for anatomical structures.

Avoid unnecessary gradients, excessive animations and decorative components.

## Interaction Guidelines

- Every important action should be understandable.
- Avoid unnecessary confirmation dialogs.
- Provide clear loading states.
- Provide clear error messages.
- Provide reset controls for complex interactions.
- Keep navigation consistent.
- Support desktop and tablet experiences.
- Ensure mobile layouts remain usable.

Do not make the interface unnecessarily complicated.

---

# 12. PERFORMANCE REQUIREMENTS

Performance is a fundamental requirement.

The application must remain responsive when users explore detailed anatomical models.

Follow these rules:

1. Load models on demand.
2. Avoid loading the entire anatomical library simultaneously.
3. Optimize geometry and textures.
4. Use efficient React state management.
5. Avoid unnecessary component re-renders.
6. Dispose of unused Three.js resources.
7. Use instancing where appropriate.
8. Implement appropriate level-of-detail strategies.
9. Avoid excessively large textures.
10. Monitor rendering performance.

The application should support modern desktop browsers and progressively adapt to lower-powered devices.

Use WebGL as the baseline rendering target.

Treat WebGPU as an optional future enhancement.

---

# 13. SCIENTIFIC ACCURACY

Scientific accuracy is a non-negotiable requirement.

The application is intended for educational use, including medical education.

Do not generate anatomical descriptions, functions, locations or relationships based on assumptions.

Use credible scientific and educational references.

Potential reference resources include:

- Terminologia Anatomica.
- FIPAT.
- OpenStax Anatomy and Physiology.
- NIH Visible Human Project.
- Established medical anatomy textbooks and atlases.

Verify licensing before incorporating third-party datasets, models, illustrations or other materials.

AI-generated anatomical models must be reviewed before being presented as medically accurate.

Where information is uncertain or simplified for educational purposes, make that clear.

The application should distinguish educational explanations from clinical advice.

---

# 14. PROJECT DIRECTORY STRUCTURE

Use a simple and maintainable structure.

Suggested initial structure:

```text
human-anatomy-explorer/
│
├── AGENTS.md
├── README.md
├── package.json
├── next.config.ts
├── tsconfig.json
│
├── public/
│   ├── models/
│   │   ├── human-body/
│   │   ├── skeleton/
│   │   ├── muscles/
│   │   ├── organs/
│   │   └── microscopic/
│   │
│   ├── textures/
│   ├── images/
│   └── icons/
│
├── src/
│   │
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   └── explore/
│   │
│   ├── components/
│   │   ├── layout/
│   │   ├── navigation/
│   │   ├── anatomy/
│   │   └── ui/
│   │
│   ├── features/
│   │   ├── body-explorer/
│   │   ├── organ-explorer/
│   │   ├── dissection/
│   │   └── microscopic-explorer/
│   │
│   ├── anatomy-engine/
│   │   ├── scene/
│   │   ├── loaders/
│   │   ├── interactions/
│   │   ├── camera/
│   │   ├── layers/
│   │   ├── selection/
│   │   └── performance/
│   │
│   ├── data/
│   │   ├── systems/
│   │   ├── organs/
│   │   ├── structures/
│   │   ├── tissues/
│   │   └── cells/
│   │
│   ├── stores/
│   ├── hooks/
│   ├── lib/
│   └── types/
│
└── docs/
    ├── project-overview.md
    ├── architecture.md
    ├── anatomy-data.md
    ├── 3d-assets.md
    └── development-roadmap.md
```

This is an initial organizational guide.

Do not create empty folders or unnecessary abstractions just to match the proposed structure.

Adapt it as the actual implementation develops.

---

# 15. DEVELOPMENT ROADMAP

Development must happen incrementally.

Do not attempt to implement the entire platform in one development cycle.

## Phase 1: 3D Foundation

Build:

- Next.js application.
- 3D rendering environment.
- Human body model integration.
- Camera controls.
- Object selection.
- Basic interface.
- Loading and error states.

Acceptance criteria:

A user can open the application, see the human body, rotate it, zoom in and select available anatomical objects.

## Phase 2: Anatomical Systems

Build:

- Skeletal system.
- Muscular system.
- Major internal organs.
- System visibility controls.
- Anatomical navigation.
- Information panel.

Acceptance criteria:

A user can independently explore available anatomical systems and their associated structures.

## Phase 3: Organ Exploration

Build:

- Detailed organ models.
- Organ-specific views.
- Anatomical hotspots.
- Internal structures.
- Anatomical explanations.

Acceptance criteria:

A user can select an organ, examine it independently and explore its major anatomical structures.

## Phase 4: Virtual Dissection

Build:

- Anatomical layer controls.
- Independent mesh visibility.
- Layer removal and restoration.
- Organ cutaway views.
- Dissection reset.

Acceptance criteria:

A user can reveal underlying structures through meaningful anatomical dissection interactions.

## Phase 5: Microscopic Exploration

Build:

- Tissue models.
- Cell models.
- Cellular components.
- Related anatomical navigation.

Acceptance criteria:

Users can explore biological structures at the microscopic level.

## Phase 6: Learning Resources

Build:

- Anatomical search.
- Related structures.
- Educational explanations.
- Clinical relevance.
- Quizzes and learning exercises.

Acceptance criteria:

Users can discover anatomical information and use the platform as a structured learning resource.

---

# 16. FEATURES OUTSIDE THE INITIAL SCOPE

Do not implement the following unless explicitly requested:

- AI anatomy chatbot.
- Surgical training simulations.
- Virtual reality.
- Augmented reality.
- CT/MRI reconstruction.
- Patient-specific anatomical models.
- Multiplayer collaboration.
- User subscription management.
- Complex learning management systems.
- Microservices.
- Enterprise authentication.
- Dedicated backend infrastructure.

These are potential future enhancements.

Do not introduce them into the initial release.

---

# 17. CODING STANDARDS

Follow these engineering rules.

## TypeScript

- Use TypeScript throughout.
- Avoid `any` unless absolutely necessary.
- Define reusable interfaces and types.
- Use explicit return types where they improve clarity.
- Validate external data.

## React

- Use functional components.
- Prefer reusable components.
- Separate 3D rendering from general interface components.
- Avoid unnecessary component nesting.
- Avoid unnecessary state duplication.

## Three.js / React Three Fiber

- Keep 3D logic modular.
- Avoid unnecessary React re-renders.
- Properly dispose of resources.
- Use appropriate geometry and material reuse.
- Avoid loading models unnecessarily.
- Keep anatomical selection logic separate from presentation.

## General

- Use meaningful variable and function names.
- Avoid unnecessary abstractions.
- Keep functions focused.
- Write maintainable code.
- Handle errors properly.
- Avoid duplicated logic.
- Do not hardcode reusable anatomical content inside UI components.

Do not introduce a library simply because it is popular.

Every dependency should have a clear purpose.

---

# 18. INSTRUCTIONS FOR CODEX

You are the engineering agent responsible for implementing Human Anatomy Explorer.

You must understand the product vision before making architectural or implementation decisions.

Follow these instructions.

### Before writing code

1. Read this entire AGENTS.md document.
2. Inspect the existing project structure.
3. Understand the current implementation.
4. Identify existing dependencies.
5. Review relevant documentation.
6. Identify the smallest implementation step that advances the project.

Do not assume the repository is empty.

Do not overwrite existing functionality without understanding its purpose.

### During implementation

1. Work incrementally.
2. Implement one coherent feature at a time.
3. Follow the existing architecture.
4. Prioritize functionality over decorative elements.
5. Keep the interface simple.
6. Test important interactions.
7. Check browser console errors.
8. Verify 3D rendering performance.
9. Update documentation where necessary.

### Architectural decisions

Do not unnecessarily redesign the project.

Do not introduce additional frameworks or infrastructure without justification.

If an architectural decision could significantly affect the future development of the application, explain the trade-offs before implementing it.

### Anatomical content

Never fabricate scientific facts.

Do not represent a generic or AI-generated model as a validated anatomical structure.

Use meaningful identifiers for anatomical objects.

Maintain consistency between 3D model identifiers and anatomical data.

### Asset handling

Do not assume that a model exists merely because a file path has been specified.

Verify asset availability before integrating it.

Do not silently replace missing anatomical models with unrelated placeholder geometry.

Clearly identify temporary placeholders.

### Scope control

Always prioritize the current development phase.

Do not implement future features prematurely.

Avoid overengineering.

The objective is a working, maintainable and useful application.

---

# 19. DEFINITION OF A SUCCESSFUL INITIAL RELEASE

The initial release is successful when:

1. The application loads reliably.
2. A complete human body model is visible.
3. Users can rotate and zoom the model.
4. Users can select available anatomical structures.
5. Users can explore major anatomical systems.
6. Users can view anatomical information.
7. Users can show and hide available anatomical layers.
8. Users can explore selected organs.
9. Basic virtual dissection works on prepared assets.
10. The application performs smoothly on supported devices.

The initial release does not need to contain every human anatomical structure.

It must establish the foundation that allows the anatomical library to expand without major architectural changes.

---

# 20. FINAL PRODUCT DIRECTION

Always remember what we are building.

Human Anatomy Explorer is not intended to be a complicated hospital management system, enterprise platform or scientific simulation framework.

It is a simple, powerful and interactive educational tool.

The central experience is:

**See → Select → Explore → Understand → Dissect → Learn.**

Every development decision should support this experience.

If a feature makes the application unnecessarily complicated without significantly improving learning, do not implement it.

If a technical abstraction does not solve a real problem, do not introduce it.

If an additional technology is not necessary, do not add it.

Build the simplest architecture capable of delivering the intended experience while allowing the application to grow.

**The 3D human body is the heart of the product. Everything else exists to make exploring and understanding it easier.**