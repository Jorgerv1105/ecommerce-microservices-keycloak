import React, { Suspense } from "react";
import { useRoutes } from "react-router-dom";
import { appRoutes } from "./router/appRoutes.jsx";
import Loader from "./components/Loader.jsx";

export default function App() {
  const element = useRoutes(appRoutes);
  return <Suspense fallback={<Loader full />}>{element}</Suspense>;
}
