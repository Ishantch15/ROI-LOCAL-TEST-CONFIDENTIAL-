// components/analytics/shared/CustomXAxisTick.jsx
export const CustomXAxisTick = ({ x, y, payload }) => {
     const lines = payload.value.includes('\n') ? payload.value.split('\n') : [payload.value]

     return (
          <g transform={`translate(${x},${y})`}>
               {/* Current period date - top line */}
               <text
                    x={0}
                    y={0}
                    dy={16}
                    textAnchor="middle"
                    fill="#374151"
                    fontSize="12"
                    fontWeight="500">
                    {lines[0] || ''}
               </text>
               {/* Comparison period date - bottom line */}
               {lines[1] && (
                    <text
                         x={0}
                         y={0}
                         dy={32}
                         textAnchor="middle"
                         fill="#F59E0B"
                         fontSize="12"
                         fontWeight="500">
                         {lines[1]}
                    </text>
               )}
          </g>
     )
}
