// Runs before first paint so the saved theme (light by default) applies without a flash.
// Keep the storage key and resolve logic in sync with components/admin/layout/ThemeToggle.tsx.
const themeScript = `try{var t=localStorage.getItem("care-admin-theme");var d=t==="dark"||(t==="system"&&matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.classList.toggle("dark",d)}catch(e){}`;

export default function ThemeScript() {
  return <script dangerouslySetInnerHTML={{ __html: themeScript }} />;
}
