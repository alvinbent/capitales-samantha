import React, { useEffect, useRef, useState } from 'react';
import * as d3 from 'd3';
import * as topojson from 'topojson-client';

interface MapProps {
  highlightId?: string;
  zoomTo?: [number, number]; // [longitude, latitude]
}

export const Map: React.FC<MapProps> = ({ highlightId, zoomTo }) => {
  const svgRef = useRef<SVGSVGElement>(null);
  const [worldData, setWorldData] = useState<any>(null);

  useEffect(() => {
    // Fetch world map data
    fetch('https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json')
      .then(response => response.json())
      .then(data => {
        setWorldData(data);
      });
  }, []);

  useEffect(() => {
    if (!worldData || !svgRef.current) return;

    const width = svgRef.current.clientWidth;
    const height = svgRef.current.clientHeight;

    const svg = d3.select(svgRef.current);
    svg.selectAll('*').remove();

    const projection = d3.geoMercator()
      .scale(width / 2 / Math.PI)
      .translate([width / 2, height / 1.5]);

    const path = d3.geoPath().projection(projection);

    const g = svg.append('g');

    // Draw countries
    const countries = topojson.feature(worldData, worldData.objects.countries) as any;

    g.selectAll('path')
      .data(countries.features)
      .enter()
      .append('path')
      .attr('d', path as any)
      .attr('fill', (d: any) => d.id === highlightId ? '#FF7043' : '#ffffff')
      .attr('stroke', '#CFD8DC')
      .attr('stroke-width', 0.5)
      .attr('class', 'transition-colors duration-500');

    // Zoom logic
    if (zoomTo) {
      const [lon, lat] = zoomTo;
      const center = projection([lon, lat]);
      if (center) {
        const zoomScale = 4;
        const x = center[0];
        const y = center[1];

        svg.transition()
          .duration(1000)
          .call(
            d3.zoom<SVGSVGElement, unknown>().transform as any,
            d3.zoomIdentity
              .translate(width / 2, height / 2)
              .scale(zoomScale)
              .translate(-x, -y)
          );
        
        g.transition()
          .duration(1000)
          .attr('transform', `translate(${width / 2 - x * zoomScale}, ${height / 2 - y * zoomScale}) scale(${zoomScale})`);
      }
    } else {
      // Reset zoom
      g.transition()
        .duration(1000)
        .attr('transform', 'translate(0,0) scale(1)');
    }

  }, [worldData, highlightId, zoomTo]);

  return (
    <div className="w-full h-full bg-blue-50 rounded-2xl overflow-hidden shadow-inner relative">
      <svg
        ref={svgRef}
        className="w-full h-full"
        viewBox="0 0 800 450"
        preserveAspectRatio="xMidYMid meet"
      />
      <div className="absolute bottom-4 right-4 text-[10px] text-gray-400 pointer-events-none">
        Mapa interactivo de geografía
      </div>
    </div>
  );
};
