import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { MindMapNode } from '../types';

interface MindMapProps {
  data: MindMapNode;
}

export const MindMap: React.FC<MindMapProps> = ({ data }) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!data || !svgRef.current || !containerRef.current) return;

    const width = containerRef.current.clientWidth;
    const height = 500;
    
    // Clear previous SVG content
    d3.select(svgRef.current).selectAll("*").remove();

    const svg = d3.select(svgRef.current)
      .attr("width", width)
      .attr("height", height)
      .style("background", "#f8fafc")
      .style("border-radius", "1rem")
      .style("overflow", "visible");

    const g = svg.append("g").attr("transform", `translate(80, ${height / 2})`);

    // Hierarchy setup
    const root = d3.hierarchy<MindMapNode>(data);
    
    // Tree layout
    const treeLayout = d3.tree<MindMapNode>().size([height - 100, width - 300]);
    treeLayout(root);

    // Links
    g.selectAll(".link")
      .data(root.links())
      .enter()
      .append("path")
      .attr("class", "link")
      .attr("d", d3.linkHorizontal()
        .x((d: any) => d.y)
        .y((d: any) => d.x) as any
      )
      .attr("fill", "none")
      .attr("stroke", "#cbd5e1")
      .attr("stroke-width", 2);

    // Nodes
    const node = g.selectAll(".node")
      .data(root.descendants())
      .enter()
      .append("g")
      .attr("class", "node")
      .attr("transform", (d: any) => `translate(${d.y},${d.x})`);

    node.append("circle")
      .attr("r", 6)
      .attr("fill", (d) => d.children ? "#4f46e5" : "#06b6d4")
      .attr("stroke", "#fff")
      .attr("stroke-width", 2);

    node.append("text")
      .attr("dy", 3)
      .attr("x", (d) => d.children ? -10 : 10)
      .style("text-anchor", (d) => d.children ? "end" : "start")
      .text((d) => d.data.name)
      .style("font-size", "12px")
      .style("font-family", "Inter, sans-serif")
      .style("fill", "#1e293b")
      .style("text-shadow", "0 1px 0 #fff, 1px 0 0 #fff, 0 -1px 0 #fff, -1px 0 0 #fff");

    // Zoom capabilities
    const zoom = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.5, 2])
      .on("zoom", (event) => {
         g.attr("transform", event.transform);
      });

    d3.select(svgRef.current).call(zoom);

  }, [data]);

  return (
    <div ref={containerRef} className="w-full overflow-hidden rounded-xl shadow-inner border border-slate-200">
       <svg ref={svgRef} className="cursor-move"></svg>
       <div className="p-2 text-xs text-gray-400 text-center italic">Drag to pan, scroll to zoom</div>
    </div>
  );
};
