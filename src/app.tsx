import { Routes, Route, Navigate } from "react-router-dom";
import { Layout } from "@/components/Layout";
import NotFoundPage from "@/pages/NotFoundPage/NotFoundPage";
import WorkspacePage from "@/pages/WorkspacePage/WorkspacePage";
import CanvasEditorPage from "@/pages/CanvasEditorPage/CanvasEditorPage";
import ModelManagerPage from "@/pages/ModelManagerPage/ModelManagerPage";
import MaterialLibraryPage from "@/pages/MaterialLibraryPage/MaterialLibraryPage";
import PromptLibraryPage from "@/pages/PromptLibraryPage/PromptLibraryPage";

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<WorkspacePage />} />
        <Route path="editor/:projectId" element={<CanvasEditorPage />} />
        <Route path="models" element={<ModelManagerPage />} />
        <Route path="materials" element={<MaterialLibraryPage />} />
        <Route path="prompts" element={<PromptLibraryPage />} />
      </Route>
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
