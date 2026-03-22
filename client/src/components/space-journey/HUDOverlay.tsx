/**
 * HUDOverlay - Heads-Up Display overlay showing telemetry data
 * 
 * Requirements: 6.1, 6.2, 6.3, 6.4, 6.5
 * - Display real-time camera coordinates (X, Y, Z) at 10Hz
 * - Display velocity in km/s
 * - Display current celestial body name and distance
 * - Display mission elapsed time (T+ HH:MM:SS)
 * - Display system status indicators
 */

import { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';

export interface HUDOverlayProps {
  camera: THREE.PerspectiveCamera | null;
  scrollProgress: number; // 0-1 scroll progress
  missionStartTime?: number; // Timestamp when mission started (defaults to now)
}

// Celestial body configurations (same as CameraController)
const CELESTIAL_BODIES = [
  { name: 'Earth', position: new THREE.Vector3(30, 0, 0), radius: 22, scrollStart: 0.0, scrollEnd: 0.15 },
  { name: 'Moon', position: new THREE.Vector3(-28, 3, -280), radius: 16, scrollStart: 0.0, scrollEnd: 0.15 },
  { name: 'Sun', position: new THREE.Vector3(38, -4, -560), radius: 28, scrollStart: 0.15, scrollEnd: 0.30 },
  { name: 'Solar System', position: new THREE.Vector3(0, 0, -850), radius: 155, scrollStart: 0.30, scrollEnd: 0.45 },
  { name: 'Red Giant', position: new THREE.Vector3(-42, 5, -1120), radius: 42, scrollStart: 0.45, scrollEnd: 0.60 },
  { name: 'Black Hole', position: new THREE.Vector3(36, 0, -1380), radius: 11, scrollStart: 0.60, scrollEnd: 0.75 },
  { name: 'Milky Way', position: new THREE.Vector3(0, -10, -1620), radius: 185, scrollStart: 0.75, scrollEnd: 0.85 },
  { name: 'Wormhole Tunnel', position: new THREE.Vector3(0, 0, -1860), radius: 50, scrollStart: 0.85, scrollEnd: 0.95 },
  { name: 'Contact Void', position: new THREE.Vector3(0, 0, -2050), radius: 100, scrollStart: 0.95, scrollEnd: 1.0 },
];

interface TelemetryData {
  coordinates: { x: number; y: number; z: number };
  velocity: number; // km/s
  currentBody: string;
  distance: number; // distance to current body in km
  missionTime: string; // T+ HH:MM:SS
}

interface SystemStatus {
  nav: 'nominal' | 'warning' | 'critical';
  comm: 'nominal' | 'warning' | 'critical';
  life: 'nominal' | 'warning' | 'critical';
  power: 'nominal' | 'warning' | 'critical';
}

/**
 * Format time as T+ HH:MM:SS
 */
function formatMissionTime(elapsedMs: number): string {
  const totalSeconds = Math.floor(elapsedMs / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  
  return `T+ ${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
}

/**
 * Get current celestial body based on scroll progress
 */
function getCurrentBody(progress: number): { name: string; distance: number; position: THREE.Vector3 } | null {
  for (const body of CELESTIAL_BODIES) {
    if (progress >= body.scrollStart && progress <= body.scrollEnd) {
      return {
        name: body.name,
        distance: 0, // Will be calculated with camera position
        position: body.position,
      };
    }
  }
  return null;
}

/**
 * HUDOverlay component
 */
export function HUDOverlay({ 
  camera, 
  scrollProgress, 
  missionStartTime = Date.now() 
}: HUDOverlayProps) {
  const [telemetry, setTelemetry] = useState<TelemetryData>({
    coordinates: { x: 0, y: 0, z: 0 },
    velocity: 0,
    currentBody: 'Deep Space',
    distance: 0,
    missionTime: 'T+ 00:00:00',
  });
  
  const [systemStatus, setSystemStatus] = useState<SystemStatus>({
    nav: 'nominal',
    comm: 'nominal',
    life: 'nominal',
    power: 'nominal',
  });
  
  const lastPositionRef = useRef<THREE.Vector3 | null>(null);
  const lastUpdateTimeRef = useRef<number>(0);
  const animationFrameRef = useRef<number>(0);
  
  // Update telemetry at 10Hz
  useEffect(() => {
    const updateInterval = 100; // 10Hz = 100ms
    
    const updateTelemetry = () => {
      const now = Date.now();
      
      // Update mission time
      const elapsedMs = now - missionStartTime;
      const missionTime = formatMissionTime(elapsedMs);
      
      // Get camera position
      let coordinates = { x: 0, y: 0, z: 0 };
      let velocity = 0;
      
      if (camera) {
        coordinates = {
          x: Math.round(camera.position.x * 10) / 10,
          y: Math.round(camera.position.y * 10) / 10,
          z: Math.round(camera.position.z * 10) / 10,
        };
        
        // Calculate velocity based on position change
        if (lastPositionRef.current) {
          const currentPos = camera.position.clone();
          const distanceMoved = currentPos.distanceTo(lastPositionRef.current);
          const timeDelta = (now - lastUpdateTimeRef.current) / 1000; // seconds
          
          if (timeDelta > 0) {
            // Convert to km/s (assuming 1 unit = 1 km for simplicity)
            velocity = Math.round((distanceMoved / timeDelta) * 10) / 10;
          }
          
          lastPositionRef.current = currentPos;
        } else {
          lastPositionRef.current = camera.position.clone();
        }
        
        lastUpdateTimeRef.current = now;
      }
      
      // Get current celestial body and distance
      const currentBodyInfo = getCurrentBody(scrollProgress);
      let currentBody = 'Deep Space';
      let distance = 0;
      
      if (currentBodyInfo && camera) {
        currentBody = currentBodyInfo.name;
        const dist = camera.position.distanceTo(currentBodyInfo.position);
        distance = Math.round(dist * 10) / 10; // Convert to km, round to 1 decimal
      }
      
      // Update system status (simulated for now)
      // In a real app, this would come from actual system monitoring
      const newStatus: SystemStatus = {
        nav: velocity > 500 ? 'warning' : 'nominal',
        comm: 'nominal',
        life: 'nominal',
        power: velocity > 800 ? 'warning' : 'nominal',
      };
      
      setTelemetry({
        coordinates,
        velocity,
        currentBody,
        distance,
        missionTime,
      });
      
      setSystemStatus(newStatus);
    };
    
    // Initial update
    updateTelemetry();
    
    // Set up interval for 10Hz updates
    const intervalId = setInterval(updateTelemetry, updateInterval);
    
    return () => {
      clearInterval(intervalId);
    };
  }, [camera, scrollProgress, missionStartTime]);
  
  // Status indicator color
  const getStatusColor = (status: 'nominal' | 'warning' | 'critical') => {
    switch (status) {
      case 'nominal':
        return '#00ff88';
      case 'warning':
        return '#ffaa00';
      case 'critical':
        return '#ff3366';
      default:
        return '#00ff88';
    }
  };
  
  return (
    <div 
      className="fixed inset-0 pointer-events-none z-50"
      style={{ fontFamily: '"Orbitron", "Rajdhani", "Courier New", monospace' }}
    >
      {/* Top-left: Coordinates and Velocity */}
      <div 
        className="absolute top-4 left-4 p-3 rounded-lg"
        style={{
          backgroundColor: 'rgba(0, 20, 40, 0.7)',
          backdropFilter: 'blur(8px)',
          border: '1px solid rgba(0, 255, 255, 0.2)',
        }}
      >
        <div className="text-xs text-cyan-400 mb-1" style={{ textShadow: '0 0 5px #00ffff' }}>
          COORDINATES
        </div>
        <div className="text-sm text-cyan-100 font-mono">
          <div>X: {telemetry.coordinates.x.toFixed(1).padStart(8)} km</div>
          <div>Y: {telemetry.coordinates.y.toFixed(1).padStart(8)} km</div>
          <div>Z: {telemetry.coordinates.z.toFixed(1).padStart(8)} km</div>
        </div>
        <div className="mt-2 text-xs text-cyan-400" style={{ textShadow: '0 0 5px #00ffff' }}>
          VELOCITY
        </div>
        <div className="text-lg text-cyan-100 font-mono" style={{ textShadow: '0 0 10px #00ffff' }}>
          {telemetry.velocity.toFixed(1).padStart(6)} km/s
        </div>
      </div>
      
      {/* Top-right: Mission Time and Current Body */}
      <div 
        className="absolute top-4 right-4 p-3 rounded-lg text-right"
        style={{
          backgroundColor: 'rgba(0, 20, 40, 0.7)',
          backdropFilter: 'blur(8px)',
          border: '1px solid rgba(0, 255, 255, 0.2)',
        }}
      >
        <div className="text-xs text-cyan-400 mb-1" style={{ textShadow: '0 0 5px #00ffff' }}>
          MISSION ELAPSED TIME
        </div>
        <div className="text-lg text-cyan-100 font-mono" style={{ textShadow: '0 0 10px #00ffff' }}>
          {telemetry.missionTime}
        </div>
        <div className="mt-2 text-xs text-cyan-400" style={{ textShadow: '0 0 5px #00ffff' }}>
          NEAREST BODY
        </div>
        <div className="text-sm text-cyan-100 font-mono">
          {telemetry.currentBody}
        </div>
        {telemetry.distance > 0 && (
          <div className="text-xs text-cyan-300 font-mono">
            {telemetry.distance.toFixed(1)} km
          </div>
        )}
      </div>
      
      {/* Bottom-left: System Status Indicators */}
      <div 
        className="absolute bottom-4 left-4 p-3 rounded-lg"
        style={{
          backgroundColor: 'rgba(0, 20, 40, 0.7)',
          backdropFilter: 'blur(8px)',
          border: '1px solid rgba(0, 255, 255, 0.2)',
        }}
      >
        <div className="text-xs text-cyan-400 mb-2" style={{ textShadow: '0 0 5px #00ffff' }}>
          SYSTEM STATUS
        </div>
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <div 
              className="w-2 h-2 rounded-full"
              style={{ 
                backgroundColor: getStatusColor(systemStatus.nav),
                boxShadow: `0 0 8px ${getStatusColor(systemStatus.nav)}`,
              }}
            />
            <span className="text-xs text-cyan-200">NAV</span>
            <span className="text-xs text-cyan-400 uppercase">{systemStatus.nav}</span>
          </div>
          <div className="flex items-center gap-2">
            <div 
              className="w-2 h-2 rounded-full"
              style={{ 
                backgroundColor: getStatusColor(systemStatus.comm),
                boxShadow: `0 0 8px ${getStatusColor(systemStatus.comm)}`,
              }}
            />
            <span className="text-xs text-cyan-200">COMM</span>
            <span className="text-xs text-cyan-400 uppercase">{systemStatus.comm}</span>
          </div>
          <div className="flex items-center gap-2">
            <div 
              className="w-2 h-2 rounded-full"
              style={{ 
                backgroundColor: getStatusColor(systemStatus.life),
                boxShadow: `0 0 8px ${getStatusColor(systemStatus.life)}`,
              }}
            />
            <span className="text-xs text-cyan-200">LIFE</span>
            <span className="text-xs text-cyan-400 uppercase">{systemStatus.life}</span>
          </div>
          <div className="flex items-center gap-2">
            <div 
              className="w-2 h-2 rounded-full"
              style={{ 
                backgroundColor: getStatusColor(systemStatus.power),
                boxShadow: `0 0 8px ${getStatusColor(systemStatus.power)}`,
              }}
            />
            <span className="text-xs text-cyan-200">PWR</span>
            <span className="text-xs text-cyan-400 uppercase">{systemStatus.power}</span>
          </div>
        </div>
      </div>
      
      {/* Bottom-right: Scroll Progress */}
      <div 
        className="absolute bottom-4 right-4 p-3 rounded-lg"
        style={{
          backgroundColor: 'rgba(0, 20, 40, 0.7)',
          backdropFilter: 'blur(8px)',
          border: '1px solid rgba(0, 255, 255, 0.2)',
        }}
      >
        <div className="text-xs text-cyan-400 mb-1" style={{ textShadow: '0 0 5px #00ffff' }}>
          MISSION PROGRESS
        </div>
        <div className="text-lg text-cyan-100 font-mono" style={{ textShadow: '0 0 10px #00ffff' }}>
          {(scrollProgress * 100).toFixed(1)}%
        </div>
        <div 
          className="mt-2 h-1 rounded-full"
          style={{
            backgroundColor: 'rgba(0, 255, 255, 0.2)',
            width: '120px',
          }}
        >
          <div 
            className="h-full rounded-full"
            style={{
              backgroundColor: '#00ffff',
              boxShadow: '0 0 10px #00ffff',
              width: `${scrollProgress * 100}%`,
              transition: 'width 0.1s ease-out',
            }}
          />
        </div>
      </div>
    </div>
  );
}

export default HUDOverlay;