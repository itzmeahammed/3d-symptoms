import React, { useRef, useState, useEffect, useMemo } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Text3D, Float, Html, PerspectiveCamera, Environment, ContactShadows } from '@react-three/drei';
import { motion } from 'framer-motion-3d';
import { useSymptomContext } from '../context/SymptomContext';
import * as THREE from 'three';

// Enhanced body part interface with detailed medical information
interface BodyPartProps {
  position: [number, number, number];
  name: string;
  region: string;
  color: string;
  size?: number;
  shape?: 'sphere' | 'cylinder' | 'box' | 'capsule';
  rotation?: [number, number, number];
  medicalInfo?: {
    anatomicalName: string;
    commonConditions: string[];
    urgencyIndicators: string[];
  };
}

// Advanced 3D body part component with medical-grade interactions
const BodyPart: React.FC<BodyPartProps> = ({ 
  position, 
  name, 
  region, 
  color, 
  size = 0.3, 
  shape = 'sphere',
  rotation = [0, 0, 0],
  medicalInfo 
}) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);
  const [clicked, setClicked] = useState(false);
  const { selectRegion, selectedRegion } = useSymptomContext();
  const { camera } = useThree();
  
  const isSelected = selectedRegion === region;

  // Smooth animation frame updates
  useFrame((state) => {
    if (meshRef.current) {
      const targetScale = hovered ? 1.15 : isSelected ? 1.1 : 1;
      meshRef.current.scale.lerp(new THREE.Vector3(targetScale, targetScale, targetScale), 0.1);
      
      // Subtle floating animation for selected parts
      if (isSelected) {
        meshRef.current.position.y = position[1] + Math.sin(state.clock.elapsedTime * 2) * 0.02;
      } else {
        meshRef.current.position.y = THREE.MathUtils.lerp(meshRef.current.position.y, position[1], 0.1);
      }
    }
  });

  // Handle body part selection with camera animation
  const handleClick = () => {
    setClicked(true);
    selectRegion(region);
    
    // Smooth camera transition to focus on selected part
    const targetPosition = new THREE.Vector3(
      position[0] * 1.5,
      position[1] * 1.2,
      camera.position.z * 0.8
    );
    
    // Animate camera position
    const startPosition = camera.position.clone();
    const duration = 1000; // 1 second
    const startTime = Date.now();
    
    const animateCamera = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const easeProgress = 1 - Math.pow(1 - progress, 3); // Ease out cubic
      
      camera.position.lerpVectors(startPosition, targetPosition, easeProgress);
      
      if (progress < 1) {
        requestAnimationFrame(animateCamera);
      }
    };
    
    animateCamera();
    
    setTimeout(() => setClicked(false), 200);
  };

  // Render different 3D shapes based on body part type
  const renderGeometry = () => {
    switch (shape) {
      case 'cylinder':
        return <cylinderGeometry args={[size * 0.8, size, size * 2, 12]} />;
      case 'box':
        return <boxGeometry args={[size, size, size]} />;
      case 'capsule':
        return <capsuleGeometry args={[size * 0.6, size * 1.5, 8, 16]} />;
      default:
        return <sphereGeometry args={[size, 16, 16]} />;
    }
  };

  // Professional medical color scheme
  const getMaterialColor = () => {
    if (isSelected) return '#3B82F6'; // Medical blue
    if (hovered) return '#6B7280'; // Professional grey
    return color;
  };

  const getMaterialOpacity = () => {
    if (clicked) return 0.9;
    if (isSelected) return 0.85;
    if (hovered) return 0.75;
    return 0.65;
  };

  return (
    <group position={position} rotation={rotation}>
      {/* Main body part mesh */}
      <mesh
        ref={meshRef}
        onClick={handleClick}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHovered(false);
          document.body.style.cursor = 'default';
        }}
      >
        {renderGeometry()}
        <meshStandardMaterial
          color={getMaterialColor()}
          transparent
          opacity={getMaterialOpacity()}
          roughness={0.3}
          metalness={0.1}
          emissive={isSelected ? '#1E40AF' : '#000000'}
          emissiveIntensity={isSelected ? 0.1 : 0}
        />
      </mesh>
      
      {/* Glowing outline for selected parts */}
      {isSelected && (
        <mesh>
          {renderGeometry()}
          <meshBasicMaterial
            color="#3B82F6"
            transparent
            opacity={0.2}
            side={THREE.BackSide}
          />
        </mesh>
      )}
      
      {/* 3D floating labels */}
      {(hovered || isSelected) && (
        <Float speed={2} rotationIntensity={0.1} floatIntensity={0.2}>
          <Html
            position={[0, size + 0.3, 0]}
            center
            distanceFactor={8}
            occlude
          >
            <div className="bg-white/95 backdrop-blur-sm px-3 py-2 rounded-lg shadow-lg border border-gray-200">
              <div className="text-sm font-semibold text-gray-900">{name}</div>
              {medicalInfo && (
                <div className="text-xs text-gray-600 mt-1">
                  {medicalInfo.anatomicalName}
                </div>
              )}
              {isSelected && (
                <div className="text-xs text-blue-600 mt-1 font-medium">
                  Click to explore symptoms
                </div>
              )}
            </div>
          </Html>
        </Float>
      )}
      
      {/* Pulse animation for high-priority regions */}
      {isSelected && (
        <mesh>
          {renderGeometry()}
          <meshBasicMaterial
            color="#EF4444"
            transparent
            opacity={0.1 + Math.sin(Date.now() * 0.005) * 0.05}
          />
        </mesh>
      )}
    </group>
  );
};

// Comprehensive human body model with detailed anatomy
const HumanBody: React.FC = () => {
  const bodyParts = useMemo(() => [
    // Head and Neck Region
    {
      position: [0, 2.2, 0] as [number, number, number],
      name: 'Head',
      region: 'head',
      color: '#F87171',
      size: 0.4,
      medicalInfo: {
        anatomicalName: 'Cranium',
        commonConditions: ['Headache', 'Migraine', 'Concussion'],
        urgencyIndicators: ['Severe pain', 'Vision changes', 'Confusion']
      }
    },
    {
      position: [-0.15, 2.1, 0.3] as [number, number, number],
      name: 'Left Eye',
      region: 'head',
      color: '#FCA5A5',
      size: 0.08,
      medicalInfo: {
        anatomicalName: 'Oculus Sinister',
        commonConditions: ['Dry eyes', 'Conjunctivitis', 'Glaucoma'],
        urgencyIndicators: ['Sudden vision loss', 'Severe pain', 'Flashing lights']
      }
    },
    {
      position: [0.15, 2.1, 0.3] as [number, number, number],
      name: 'Right Eye',
      region: 'head',
      color: '#FCA5A5',
      size: 0.08,
      medicalInfo: {
        anatomicalName: 'Oculus Dexter',
        commonConditions: ['Dry eyes', 'Conjunctivitis', 'Glaucoma'],
        urgencyIndicators: ['Sudden vision loss', 'Severe pain', 'Flashing lights']
      }
    },
    {
      position: [0, 1.8, 0] as [number, number, number],
      name: 'Neck',
      region: 'head',
      color: '#FB923C',
      size: 0.25,
      shape: 'cylinder' as const,
      medicalInfo: {
        anatomicalName: 'Cervical Spine',
        commonConditions: ['Neck pain', 'Stiff neck', 'Whiplash'],
        urgencyIndicators: ['Severe pain', 'Numbness in arms', 'Difficulty swallowing']
      }
    },

    // Shoulder Region
    {
      position: [-0.9, 1.4, 0] as [number, number, number],
      name: 'Left Shoulder',
      region: 'shoulder_left',
      color: '#FBBF24',
      size: 0.3,
      medicalInfo: {
        anatomicalName: 'Left Glenohumeral Joint',
        commonConditions: ['Rotator cuff injury', 'Frozen shoulder', 'Bursitis'],
        urgencyIndicators: ['Severe pain', 'Complete loss of motion', 'Deformity']
      }
    },
    {
      position: [0.9, 1.4, 0] as [number, number, number],
      name: 'Right Shoulder',
      region: 'shoulder_right',
      color: '#FBBF24',
      size: 0.3,
      medicalInfo: {
        anatomicalName: 'Right Glenohumeral Joint',
        commonConditions: ['Rotator cuff injury', 'Frozen shoulder', 'Bursitis'],
        urgencyIndicators: ['Severe pain', 'Complete loss of motion', 'Deformity']
      }
    },

    // Chest and Torso Region
    {
      position: [0, 0.8, 0] as [number, number, number],
      name: 'Chest',
      region: 'chest',
      color: '#A3E635',
      size: 0.5,
      shape: 'box' as const,
      medicalInfo: {
        anatomicalName: 'Thoracic Cavity',
        commonConditions: ['Chest pain', 'Shortness of breath', 'Palpitations'],
        urgencyIndicators: ['Crushing chest pain', 'Difficulty breathing', 'Rapid heartbeat']
      }
    },
    {
      position: [-0.2, 0.9, 0.1] as [number, number, number],
      name: 'Heart',
      region: 'chest',
      color: '#EF4444',
      size: 0.15,
      medicalInfo: {
        anatomicalName: 'Cardiac Muscle',
        commonConditions: ['Arrhythmia', 'Angina', 'Heart attack'],
        urgencyIndicators: ['Chest pain', 'Shortness of breath', 'Sweating']
      }
    },
    {
      position: [0.3, 1.0, 0.1] as [number, number, number],
      name: 'Right Lung',
      region: 'chest',
      color: '#A78BFA',
      size: 0.2,
      shape: 'capsule' as const,
      medicalInfo: {
        anatomicalName: 'Right Pulmonary Lobe',
        commonConditions: ['Pneumonia', 'Asthma', 'COPD'],
        urgencyIndicators: ['Severe breathing difficulty', 'Chest pain', 'Coughing blood']
      }
    },
    {
      position: [-0.3, 1.0, 0.1] as [number, number, number],
      name: 'Left Lung',
      region: 'chest',
      color: '#A78BFA',
      size: 0.2,
      shape: 'capsule' as const,
      medicalInfo: {
        anatomicalName: 'Left Pulmonary Lobe',
        commonConditions: ['Pneumonia', 'Asthma', 'COPD'],
        urgencyIndicators: ['Severe breathing difficulty', 'Chest pain', 'Coughing blood']
      }
    },

    // Abdominal Region
    {
      position: [0, 0.1, 0] as [number, number, number],
      name: 'Abdomen',
      region: 'abdomen',
      color: '#34D399',
      size: 0.45,
      shape: 'cylinder' as const,
      medicalInfo: {
        anatomicalName: 'Abdominal Cavity',
        commonConditions: ['Abdominal pain', 'Nausea', 'Bloating'],
        urgencyIndicators: ['Severe pain', 'Vomiting', 'Fever']
      }
    },
    {
      position: [0.3, 0.2, 0.1] as [number, number, number],
      name: 'Liver',
      region: 'abdomen',
      color: '#92400E',
      size: 0.18,
      medicalInfo: {
        anatomicalName: 'Hepatic Organ',
        commonConditions: ['Hepatitis', 'Fatty liver', 'Cirrhosis'],
        urgencyIndicators: ['Jaundice', 'Severe pain', 'Swelling']
      }
    },
    {
      position: [-0.1, 0.0, 0.1] as [number, number, number],
      name: 'Stomach',
      region: 'abdomen',
      color: '#F59E0B',
      size: 0.15,
      medicalInfo: {
        anatomicalName: 'Gastric Organ',
        commonConditions: ['Gastritis', 'Ulcers', 'GERD'],
        urgencyIndicators: ['Severe pain', 'Vomiting blood', 'Black stools']
      }
    },
    {
      position: [-0.3, 0.3, -0.1] as [number, number, number],
      name: 'Left Kidney',
      region: 'abdomen',
      color: '#7C2D12',
      size: 0.12,
      shape: 'capsule' as const,
      medicalInfo: {
        anatomicalName: 'Left Renal Organ',
        commonConditions: ['Kidney stones', 'UTI', 'Kidney disease'],
        urgencyIndicators: ['Severe flank pain', 'Blood in urine', 'High fever']
      }
    },
    {
      position: [0.3, 0.3, -0.1] as [number, number, number],
      name: 'Right Kidney',
      region: 'abdomen',
      color: '#7C2D12',
      size: 0.12,
      shape: 'capsule' as const,
      medicalInfo: {
        anatomicalName: 'Right Renal Organ',
        commonConditions: ['Kidney stones', 'UTI', 'Kidney disease'],
        urgencyIndicators: ['Severe flank pain', 'Blood in urine', 'High fever']
      }
    },

    // Arm Region
    {
      position: [-1.3, 0.8, 0] as [number, number, number],
      name: 'Left Upper Arm',
      region: 'arm_left',
      color: '#22D3EE',
      size: 0.2,
      shape: 'cylinder' as const,
      rotation: [0, 0, Math.PI / 2],
      medicalInfo: {
        anatomicalName: 'Left Humerus',
        commonConditions: ['Muscle strain', 'Tendinitis', 'Fracture'],
        urgencyIndicators: ['Severe pain', 'Deformity', 'Loss of function']
      }
    },
    {
      position: [1.3, 0.8, 0] as [number, number, number],
      name: 'Right Upper Arm',
      region: 'arm_right',
      color: '#22D3EE',
      size: 0.2,
      shape: 'cylinder' as const,
      rotation: [0, 0, -Math.PI / 2],
      medicalInfo: {
        anatomicalName: 'Right Humerus',
        commonConditions: ['Muscle strain', 'Tendinitis', 'Fracture'],
        urgencyIndicators: ['Severe pain', 'Deformity', 'Loss of function']
      }
    },
    {
      position: [-1.3, 0.3, 0] as [number, number, number],
      name: 'Left Elbow',
      region: 'arm_left',
      color: '#0EA5E9',
      size: 0.15,
      medicalInfo: {
        anatomicalName: 'Left Elbow Joint',
        commonConditions: ['Tennis elbow', 'Bursitis', 'Arthritis'],
        urgencyIndicators: ['Severe pain', 'Swelling', 'Loss of motion']
      }
    },
    {
      position: [1.3, 0.3, 0] as [number, number, number],
      name: 'Right Elbow',
      region: 'arm_right',
      color: '#0EA5E9',
      size: 0.15,
      medicalInfo: {
        anatomicalName: 'Right Elbow Joint',
        commonConditions: ['Tennis elbow', 'Bursitis', 'Arthritis'],
        urgencyIndicators: ['Severe pain', 'Swelling', 'Loss of motion']
      }
    },
    {
      position: [-1.3, -0.2, 0] as [number, number, number],
      name: 'Left Forearm',
      region: 'arm_left',
      color: '#06B6D4',
      size: 0.18,
      shape: 'cylinder' as const,
      rotation: [0, 0, Math.PI / 2],
      medicalInfo: {
        anatomicalName: 'Left Radius & Ulna',
        commonConditions: ['Fracture', 'Tendinitis', 'Nerve compression'],
        urgencyIndicators: ['Severe pain', 'Numbness', 'Deformity']
      }
    },
    {
      position: [1.3, -0.2, 0] as [number, number, number],
      name: 'Right Forearm',
      region: 'arm_right',
      color: '#06B6D4',
      size: 0.18,
      shape: 'cylinder' as const,
      rotation: [0, 0, -Math.PI / 2],
      medicalInfo: {
        anatomicalName: 'Right Radius & Ulna',
        commonConditions: ['Fracture', 'Tendinitis', 'Nerve compression'],
        urgencyIndicators: ['Severe pain', 'Numbness', 'Deformity']
      }
    },

    // Hand Region
    {
      position: [-1.7, -0.5, 0] as [number, number, number],
      name: 'Left Hand',
      region: 'hand_left',
      color: '#8B5CF6',
      size: 0.15,
      medicalInfo: {
        anatomicalName: 'Left Manus',
        commonConditions: ['Carpal tunnel', 'Arthritis', 'Tendinitis'],
        urgencyIndicators: ['Severe pain', 'Numbness', 'Loss of grip']
      }
    },
    {
      position: [1.7, -0.5, 0] as [number, number, number],
      name: 'Right Hand',
      region: 'hand_right',
      color: '#8B5CF6',
      size: 0.15,
      medicalInfo: {
        anatomicalName: 'Right Manus',
        commonConditions: ['Carpal tunnel', 'Arthritis', 'Tendinitis'],
        urgencyIndicators: ['Severe pain', 'Numbness', 'Loss of grip']
      }
    },
    {
      position: [-1.8, -0.4, 0.1] as [number, number, number],
      name: 'Left Wrist',
      region: 'hand_left',
      color: '#7C3AED',
      size: 0.1,
      medicalInfo: {
        anatomicalName: 'Left Carpal Joint',
        commonConditions: ['Carpal tunnel', 'Sprain', 'Fracture'],
        urgencyIndicators: ['Severe pain', 'Deformity', 'Numbness']
      }
    },
    {
      position: [1.8, -0.4, 0.1] as [number, number, number],
      name: 'Right Wrist',
      region: 'hand_right',
      color: '#7C3AED',
      size: 0.1,
      medicalInfo: {
        anatomicalName: 'Right Carpal Joint',
        commonConditions: ['Carpal tunnel', 'Sprain', 'Fracture'],
        urgencyIndicators: ['Severe pain', 'Deformity', 'Numbness']
      }
    },

    // Leg Region
    {
      position: [-0.3, -0.8, 0] as [number, number, number],
      name: 'Left Thigh',
      region: 'leg_left',
      color: '#F472B6',
      size: 0.25,
      shape: 'cylinder' as const,
      medicalInfo: {
        anatomicalName: 'Left Femur',
        commonConditions: ['Muscle strain', 'Fracture', 'Blood clot'],
        urgencyIndicators: ['Severe pain', 'Swelling', 'Deformity']
      }
    },
    {
      position: [0.3, -0.8, 0] as [number, number, number],
      name: 'Right Thigh',
      region: 'leg_right',
      color: '#F472B6',
      size: 0.25,
      shape: 'cylinder' as const,
      medicalInfo: {
        anatomicalName: 'Right Femur',
        commonConditions: ['Muscle strain', 'Fracture', 'Blood clot'],
        urgencyIndicators: ['Severe pain', 'Swelling', 'Deformity']
      }
    },
    {
      position: [-0.3, -1.3, 0] as [number, number, number],
      name: 'Left Knee',
      region: 'leg_left',
      color: '#EC4899',
      size: 0.2,
      medicalInfo: {
        anatomicalName: 'Left Knee Joint',
        commonConditions: ['Arthritis', 'Meniscus tear', 'Ligament injury'],
        urgencyIndicators: ['Severe pain', 'Swelling', 'Instability']
      }
    },
    {
      position: [0.3, -1.3, 0] as [number, number, number],
      name: 'Right Knee',
      region: 'leg_right',
      color: '#EC4899',
      size: 0.2,
      medicalInfo: {
        anatomicalName: 'Right Knee Joint',
        commonConditions: ['Arthritis', 'Meniscus tear', 'Ligament injury'],
        urgencyIndicators: ['Severe pain', 'Swelling', 'Instability']
      }
    },
    {
      position: [-0.3, -1.8, 0] as [number, number, number],
      name: 'Left Shin',
      region: 'leg_left',
      color: '#DB2777',
      size: 0.18,
      shape: 'cylinder' as const,
      medicalInfo: {
        anatomicalName: 'Left Tibia & Fibula',
        commonConditions: ['Shin splints', 'Fracture', 'Muscle strain'],
        urgencyIndicators: ['Severe pain', 'Deformity', 'Inability to walk']
      }
    },
    {
      position: [0.3, -1.8, 0] as [number, number, number],
      name: 'Right Shin',
      region: 'leg_right',
      color: '#DB2777',
      size: 0.18,
      shape: 'cylinder' as const,
      medicalInfo: {
        anatomicalName: 'Right Tibia & Fibula',
        commonConditions: ['Shin splints', 'Fracture', 'Muscle strain'],
        urgencyIndicators: ['Severe pain', 'Deformity', 'Inability to walk']
      }
    },
    {
      position: [-0.35, -1.8, -0.15] as [number, number, number],
      name: 'Left Calf',
      region: 'leg_left',
      color: '#BE185D',
      size: 0.15,
      shape: 'capsule' as const,
      medicalInfo: {
        anatomicalName: 'Left Gastrocnemius',
        commonConditions: ['Muscle cramp', 'Strain', 'Blood clot'],
        urgencyIndicators: ['Severe pain', 'Swelling', 'Warmth']
      }
    },
    {
      position: [0.35, -1.8, -0.15] as [number, number, number],
      name: 'Right Calf',
      region: 'leg_right',
      color: '#BE185D',
      size: 0.15,
      shape: 'capsule' as const,
      medicalInfo: {
        anatomicalName: 'Right Gastrocnemius',
        commonConditions: ['Muscle cramp', 'Strain', 'Blood clot'],
        urgencyIndicators: ['Severe pain', 'Swelling', 'Warmth']
      }
    },

    // Foot Region
    {
      position: [-0.3, -2.3, 0] as [number, number, number],
      name: 'Left Ankle',
      region: 'foot_left',
      color: '#9333EA',
      size: 0.12,
      medicalInfo: {
        anatomicalName: 'Left Ankle Joint',
        commonConditions: ['Sprain', 'Fracture', 'Arthritis'],
        urgencyIndicators: ['Severe pain', 'Deformity', 'Inability to bear weight']
      }
    },
    {
      position: [0.3, -2.3, 0] as [number, number, number],
      name: 'Right Ankle',
      region: 'foot_right',
      color: '#9333EA',
      size: 0.12,
      medicalInfo: {
        anatomicalName: 'Right Ankle Joint',
        commonConditions: ['Sprain', 'Fracture', 'Arthritis'],
        urgencyIndicators: ['Severe pain', 'Deformity', 'Inability to bear weight']
      }
    },
    {
      position: [-0.3, -2.6, 0.1] as [number, number, number],
      name: 'Left Foot',
      region: 'foot_left',
      color: '#7C3AED',
      size: 0.2,
      shape: 'box' as const,
      rotation: [0, 0, 0],
      medicalInfo: {
        anatomicalName: 'Left Pedis',
        commonConditions: ['Plantar fasciitis', 'Bunion', 'Gout'],
        urgencyIndicators: ['Severe pain', 'Swelling', 'Inability to walk']
      }
    },
    {
      position: [0.3, -2.6, 0.1] as [number, number, number],
      name: 'Right Foot',
      region: 'foot_right',
      color: '#7C3AED',
      size: 0.2,
      shape: 'box' as const,
      rotation: [0, 0, 0],
      medicalInfo: {
        anatomicalName: 'Right Pedis',
        commonConditions: ['Plantar fasciitis', 'Bunion', 'Gout'],
        urgencyIndicators: ['Severe pain', 'Swelling', 'Inability to walk']
      }
    }
  ], []);

  return (
    <group>
      {bodyParts.map((part) => (
        <BodyPart
          key={`${part.region}-${part.name}`}
          position={part.position}
          name={part.name}
          region={part.region}
          color={part.color}
          size={part.size}
          shape={part.shape}
          rotation={part.rotation}
          medicalInfo={part.medicalInfo}
        />
      ))}
      
      {/* Body outline wireframe for reference */}
      <mesh position={[0, 0, -0.2]}>
        <cylinderGeometry args={[0.7, 0.5, 3.5, 12]} />
        <meshBasicMaterial 
          color="#E5E7EB" 
          transparent 
          opacity={0.08} 
          wireframe 
        />
      </mesh>
      
      {/* Ground plane for better depth perception */}
      <ContactShadows
        position={[0, -3, 0]}
        opacity={0.1}
        scale={8}
        blur={2}
        far={3}
      />
    </group>
  );
};

// Advanced camera controller for medical examination views
const CameraController: React.FC = () => {
  const { selectedRegion } = useSymptomContext();
  const { camera } = useThree();
  
  useEffect(() => {
    if (selectedRegion) {
      // Auto-focus camera on selected region with smooth transition
      const focusPositions: Record<string, [number, number, number]> = {
        head: [0, 2, 4],
        chest: [0, 1, 4],
        abdomen: [0, 0, 4],
        shoulder_left: [-2, 1.5, 3],
        shoulder_right: [2, 1.5, 3],
        arm_left: [-2, 0, 3],
        arm_right: [2, 0, 3],
        hand_left: [-2.5, -0.5, 2],
        hand_right: [2.5, -0.5, 2],
        leg_left: [-1, -1.5, 3],
        leg_right: [1, -1.5, 3],
        foot_left: [-1, -2.5, 2],
        foot_right: [1, -2.5, 2]
      };
      
      const targetPosition = focusPositions[selectedRegion];
      if (targetPosition) {
        const startPosition = camera.position.clone();
        const endPosition = new THREE.Vector3(...targetPosition);
        
        const duration = 1500;
        const startTime = Date.now();
        
        const animateCamera = () => {
          const elapsed = Date.now() - startTime;
          const progress = Math.min(elapsed / duration, 1);
          const easeProgress = 1 - Math.pow(1 - progress, 4); // Ease out quart
          
          camera.position.lerpVectors(startPosition, endPosition, easeProgress);
          camera.lookAt(0, 0, 0);
          
          if (progress < 1) {
            requestAnimationFrame(animateCamera);
          }
        };
        
        animateCamera();
      }
    }
  }, [selectedRegion, camera]);
  
  return null;
};

// Main 3D Body Model component with professional medical interface
const BodyModel3D: React.FC = () => {
  const [viewMode, setViewMode] = useState<'front' | 'back' | 'side'>('front');
  const [showLabels, setShowLabels] = useState(true);
  const [anatomyMode, setAnatomyMode] = useState<'basic' | 'detailed'>('detailed');
  const { selectedRegion, selectedSymptoms } = useSymptomContext();

  // Professional medical lighting setup
  const lightingSetup = (
    <>
      <ambientLight intensity={0.4} color="#ffffff" />
      <directionalLight 
        position={[10, 10, 5]} 
        intensity={0.8} 
        color="#ffffff"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
      />
      <directionalLight 
        position={[-10, 5, -5]} 
        intensity={0.3} 
        color="#f0f9ff"
      />
      <pointLight 
        position={[0, 5, 5]} 
        intensity={0.4} 
        color="#dbeafe"
      />
      <spotLight
        position={[0, 8, 0]}
        angle={0.3}
        penumbra={0.5}
        intensity={0.2}
        color="#ffffff"
      />
    </>
  );

  return (
    <div className="w-full h-full relative bg-gradient-to-br from-gray-50 to-white">
      {/* Professional medical interface controls */}
      <div className="absolute top-4 right-4 z-10 bg-white/95 backdrop-blur-sm rounded-xl p-4 shadow-lg border border-gray-200">
        <div className="space-y-3">
          <div>
            <label className="text-xs font-medium text-gray-700 mb-2 block">View Mode</label>
            <div className="flex space-x-1">
              {(['front', 'back', 'side'] as const).map((mode) => (
                <button
                  key={mode}
                  onClick={() => setViewMode(mode)}
                  className={`px-3 py-1 text-xs rounded-md transition-colors ${
                    viewMode === mode
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {mode.charAt(0).toUpperCase() + mode.slice(1)}
                </button>
              ))}
            </div>
          </div>
          
          <div>
            <label className="text-xs font-medium text-gray-700 mb-2 block">Display</label>
            <div className="space-y-1">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={showLabels}
                  onChange={(e) => setShowLabels(e.target.checked)}
                  className="w-3 h-3 text-blue-600 rounded"
                />
                <span className="ml-2 text-xs text-gray-600">Show Labels</span>
              </label>
            </div>
          </div>
          
          <div>
            <label className="text-xs font-medium text-gray-700 mb-2 block">Detail Level</label>
            <select
              value={anatomyMode}
              onChange={(e) => setAnatomyMode(e.target.value as 'basic' | 'detailed')}
              className="w-full text-xs border border-gray-300 rounded-md px-2 py-1"
            >
              <option value="basic">Basic Anatomy</option>
              <option value="detailed">Detailed Anatomy</option>
            </select>
          </div>
        </div>
      </div>

      {/* 3D Canvas with professional medical rendering */}
      <Canvas
        camera={{ position: [0, 0, 6], fov: 45 }}
        gl={{ 
          antialias: true, 
          alpha: true,
          powerPreference: "high-performance",
          stencil: false,
          depth: true
        }}
        shadows
      >
        {/* Professional medical lighting */}
        {lightingSetup}
        
        {/* Environment for realistic reflections */}
        <Environment preset="studio" />
        
        {/* Main human body model */}
        <HumanBody />
        
        {/* Camera controller for medical examination */}
        <CameraController />
        
        {/* Professional orbit controls */}
        <OrbitControls
          enablePan={true}
          enableZoom={true}
          enableRotate={true}
          minDistance={2}
          maxDistance={12}
          maxPolarAngle={Math.PI * 0.9}
          minPolarAngle={Math.PI * 0.1}
          enableDamping={true}
          dampingFactor={0.05}
          rotateSpeed={0.5}
          zoomSpeed={0.8}
          panSpeed={0.8}
        />
      </Canvas>

      {/* Professional medical information overlay */}
      <div className="absolute bottom-4 left-4 bg-white/95 backdrop-blur-sm rounded-xl p-4 shadow-lg border border-gray-200 max-w-sm">
        <div className="space-y-2">
          <div className="text-sm font-semibold text-gray-900">Medical Navigation</div>
          <div className="space-y-1 text-xs text-gray-600">
            <div className="flex items-center">
              <div className="w-2 h-2 bg-blue-600 rounded-full mr-2"></div>
              <span>Click body parts to examine symptoms</span>
            </div>
            <div className="flex items-center">
              <div className="w-2 h-2 bg-gray-400 rounded-full mr-2"></div>
              <span>Drag to rotate • Scroll to zoom</span>
            </div>
            <div className="flex items-center">
              <div className="w-2 h-2 bg-green-500 rounded-full mr-2"></div>
              <span>Hover for anatomical information</span>
            </div>
          </div>
          
          {selectedRegion && (
            <div className="mt-3 pt-3 border-t border-gray-200">
              <div className="text-xs font-medium text-blue-600 mb-1">
                Selected Region: {selectedRegion.replace('_', ' ').toUpperCase()}
              </div>
              <div className="text-xs text-gray-500">
                {selectedSymptoms.length} symptom{selectedSymptoms.length !== 1 ? 's' : ''} identified
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Professional loading indicator */}
      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 pointer-events-none">
        <div className="bg-white/90 backdrop-blur-sm rounded-lg p-4 shadow-lg border border-gray-200">
          <div className="flex items-center space-x-3">
            <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
            <span className="text-sm text-gray-700">Loading 3D Medical Model...</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BodyModel3D;