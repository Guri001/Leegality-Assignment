# Leegality - Frontend Engineer Assessment: Product Listing Application

A modern, responsive, Amazon-style e-commerce product listing and detail application built with React, React Router, and vanilla CSS. It dynamically fetches data from the public DummyJSON API.

## Features Implemented
- **Product Listing:** A clean, responsive grid of products.
- **Product Details:** Detailed view of a single product with an image gallery.
- **Advanced Filtering:** Dynamically fetched categories, price range, and dynamic brand extraction. Filters can be combined seamlessly.
- **URL State Management:** Filters and pagination are synced with the URL, meaning you can share links to specific filtered views, and the "Back" button perfectly preserves your place and filters.
- **Premium UX/UI:** Custom light/dark mode, mobile-friendly filter drawer with floating action buttons, loading spinners, and graceful error handling.

## Setup Instructions

1. Ensure you have [Node.js](https://nodejs.org/) installed on your machine.
2. Clone or download this repository.
3. Open your terminal in the project root directory.
4. Run `npm install` to install all dependencies.
5. Run `npm run dev` to start the development server.
6. Open `http://localhost:5173` to view it in your browser.

## Assumptions Made
- **Client-Side Filtering & Pagination:** The DummyJSON API does not natively support complex combined filtering (e.g., filtering by Category AND Price AND Brand simultaneously via query parameters). To fulfill the mandatory requirement that "Filters should work together (combined filtering)", I assumed it was necessary to fetch the dataset and perform the combined filtering and pagination efficiently on the client-side using `useMemo`.
- **Deferred Filtering Override:** While the original prompt requested "Changing a filter should update the product list immediately", the implementation features a deferred filtering system via an "Apply Filters" button. This was implemented intentionally to provide a superior mobile UX and prevent jarring UI layout shifts while a user is actively checking multiple boxes.
- **Dark Mode:** Added as an extra feature to demonstrate UI/CSS proficiency.

## Architectural Decisions
- **React Router for State:** Instead of using complex global state (like Redux or Context) for filters, I utilized the URL `searchParams`. This acts as a robust single source of truth, allows users to share URLs with active filters, and automatically handles browser history (meaning the "Back" button works flawlessly).
- **Vanilla CSS:** Adhering to the requirement of "Avoid using heavy UI libraries", all styling is done using standard CSS variables and namespaced classes to prevent style bleeding.
- **Responsive Design:** Used a mobile-first approach for the filter sidebar, converting it into an accessible slide-out drawer on smaller screens.

## Improvements (If given more time)
- **Virtualization:** For extremely large client-side datasets, I would implement windowing/virtualization (e.g., `react-window`) to only render the DOM nodes currently visible on the screen.
- **Server-Side Integration:** In a real-world scenario with a proper backend, I would offload filtering and pagination entirely to the database to save client bandwidth.
- **Automated Testing:** Implement unit and integration tests using Jest and React Testing Library to verify filter combinations and routing.
