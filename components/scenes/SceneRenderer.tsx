"use client";

import dynamic from "next/dynamic";
import type { ComponentType } from "react";
import type { SceneProps } from "./types";

const SceneLoading = () => (
  <div className="flex h-48 items-center justify-center text-sm text-chalk/70">
    Drawing chalkboard diagram...
  </div>
);

const AiVsMlVsDlScene = dynamic<SceneProps>(
  () => import("./AiVsMlVsDlScene").then((m) => m.AiVsMlVsDlScene),
  { loading: SceneLoading }
);

const LinearRegressionScene = dynamic<SceneProps>(
  () => import("./LinearRegressionScene").then((m) => m.LinearRegressionScene),
  { loading: SceneLoading }
);

const NeuralNetworksScene = dynamic<SceneProps>(
  () => import("./NeuralNetworksScene").then((m) => m.NeuralNetworksScene),
  { loading: SceneLoading }
);

const HowLlmsWorkScene = dynamic<SceneProps>(
  () => import("./HowLlmsWorkScene").then((m) => m.HowLlmsWorkScene),
  { loading: SceneLoading }
);

const RagBasicsScene = dynamic<SceneProps>(
  () => import("./RagBasicsScene").then((m) => m.RagBasicsScene),
  { loading: SceneLoading }
);

const AiAgentsScene = dynamic<SceneProps>(
  () => import("./AiAgentsScene").then((m) => m.AiAgentsScene),
  { loading: SceneLoading }
);

const ConceptFlowScene = dynamic<SceneProps>(
  () => import("./ConceptFlowScene").then((m) => m.ConceptFlowScene),
  { loading: SceneLoading }
);

const SCENE_MAP: Record<string, ComponentType<SceneProps>> = {
  "ai-vs-ml-vs-dl": AiVsMlVsDlScene,
  "linear-regression": LinearRegressionScene,
  "neural-networks": NeuralNetworksScene,
  "how-llms-work": HowLlmsWorkScene,
  "rag-basics": RagBasicsScene,
  "ai-agents": AiAgentsScene,
};

interface SceneRendererProps extends SceneProps {
  sceneId: string;
}

export function SceneRenderer({
  sceneId,
  cue,
  stepIndex,
  title,
}: SceneRendererProps) {
  const SceneComponent = SCENE_MAP[sceneId] ?? ConceptFlowScene;
  return <SceneComponent cue={cue} stepIndex={stepIndex} title={title} />;
}
