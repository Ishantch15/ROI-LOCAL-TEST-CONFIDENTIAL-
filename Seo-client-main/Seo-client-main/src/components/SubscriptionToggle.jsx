// import React, { useState, useEffect } from 'react';
// import ConfettiExplosion from 'react-confetti-explosion';

// const SubscriptionToggle = ({ onToggleChange, isEnabled: externalIsEnabled }) => {
//   const [isEnabled, setIsEnabled] = useState(externalIsEnabled || false);
//   const [isExploding, setIsExploding] = useState(false);

//   // Sync with external state when it changes
//   useEffect(() => {
//     if (externalIsEnabled !== undefined && externalIsEnabled !== isEnabled) {
//       setIsEnabled(externalIsEnabled);
//     }
//   }, [externalIsEnabled, isEnabled]);

//   // Function to create a confetti explosion
//   const triggerExplosion = () => {
//     setIsExploding(true);

//     // Reset the explosion state after animation completes
//     setTimeout(() => {
//       setIsExploding(false);
//     }, 3000);
//   };

//   const handleToggleChange = () => {
//     const newState = !isEnabled;
//     setIsEnabled(newState);

//     // Only trigger confetti explosion when turning ON
//     if (newState === true) {
//       triggerExplosion();
//     }

//     // Call the parent component's function and pass the new state
//     if (onToggleChange) {
//       onToggleChange(newState);
//     }
//   };

//   return (
//     <div className="max-w-xl">
//       <div className="rounded-lg p-4 transition-colors duration-300 bg-gradient-to-r from-orange-500 to-red-600">
//         <div className="flex justify-between items-center">
//           <div>
//             <div className="font-medium text-lg mb-1 text-white">
//               With reconfigured activities ($800)
//             </div>
//           </div>

//           <div className="flex items-center gap-4">
//             {isEnabled && (
//               <div className="text-2xl font-bold text-white">
//                 $800
//               </div>
//             )}
//             <button
//               onClick={handleToggleChange}
//               className={`w-12 h-6 flex items-center rounded-full p-1 ${
//                 isEnabled ? 'bg-green-500 justify-end' : 'bg-gray-900 justify-start'
//               }`}
//             >
//               <div className="bg-white w-4 h-4 rounded-full shadow-md"></div>
//             </button>
//           </div>
//         </div>

//         {isEnabled && (
//           <div className="mt-3 text-sm text-white  p-2 rounded text-center">
//             ✓ You will be directed to the monthly subscription plan upon clicking Next
//           </div>
//         )}
//       </div>

//       {/* Confetti effect when toggle is turned on */}
//       {isExploding && (
//         <ConfettiExplosion
//           className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2"
//           force={0.8}
//           duration={3000}
//           particleCount={100}
//           width={1600}
//         />
//       )}
//     </div>
//   );
// };

// export default SubscriptionToggle;
