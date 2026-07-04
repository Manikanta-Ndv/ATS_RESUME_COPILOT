"use client";

import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from "recharts";
import type { ATSResult } from "@/lib/api";

export default function ScoreRadar({ result }: { result: ATSResult }) {
  const data = [
    { axis: "Keywords", value: result.keyword_score },
    { axis: "Semantic", value: result.semantic_score },
    { axis: "Experience", value: result.experience_score },
    { axis: "Education", value: result.education_score },
    { axis: "Format", value: result.format_score },
  ];

  return (
    <ResponsiveContainer width="100%" height={260}>
      <RadarChart data={data} outerRadius="75%">
        <PolarGrid stroke="#2A353B" />
        <PolarAngleAxis dataKey="axis" tick={{ fill: "#8CA0A6", fontSize: 11 }} />
        <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
        <Radar dataKey="value" stroke="#3ED9A4" fill="#3ED9A4" fillOpacity={0.25} strokeWidth={2} />
      </RadarChart>
    </ResponsiveContainer>
  );
}
