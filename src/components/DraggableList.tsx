import React, { useState, useRef, useCallback } from 'react';
import { Note, Task } from '../types';

interface DraggableListProps {
  items: (Note | Task)[];
  renderItem: (item: Note | Task, index: number, isDragging: boolean, dragHandleProps: DragHandleProps) => React.ReactNode;
  onReorder: (itemIds: string[]) => void;
  className?: string;
  direction?: 'horizontal' | 'vertical' | 'grid';
}

interface DragHandleProps {
  onMouseDown: (e: React.MouseEvent) => void;
  onTouchStart: (e: React.TouchEvent) => void;
}

export function DraggableList({ 
  items, 
  renderItem, 
  onReorder, 
  className = '',
  direction = 'vertical'
}: DraggableListProps) {
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const draggedItemRef = useRef<string | null>(null);
  
  const handleDragStart = useCallback((e: React.DragEvent, index: number) => {
    draggedItemRef.current = items[index].id;
    setDraggedIndex(index);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', items[index].id);
    
    // Add ghost image
    const elem = e.currentTarget as HTMLElement;
    if (elem) {
      const ghost = elem.cloneNode(true) as HTMLElement;
      ghost.style.opacity = '0.8';
      ghost.style.position = 'absolute';
      ghost.style.top = '-1000px';
      document.body.appendChild(ghost);
      e.dataTransfer.setDragImage(ghost, 0, 0);
      setTimeout(() => ghost.remove(), 0);
    }
  }, [items]);

  const handleDragEnd = useCallback(() => {
    if (draggedIndex !== null && dragOverIndex !== null && draggedIndex !== dragOverIndex) {
      const newOrder = [...items.map(i => i.id)];
      const [removed] = newOrder.splice(draggedIndex, 1);
      newOrder.splice(dragOverIndex, 0, removed);
      onReorder(newOrder);
    }
    setDraggedIndex(null);
    setDragOverIndex(null);
    draggedItemRef.current = null;
  }, [draggedIndex, dragOverIndex, items, onReorder]);

  const handleDragOver = useCallback((e: React.DragEvent, index: number) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    if (index !== dragOverIndex) {
      setDragOverIndex(index);
    }
  }, [dragOverIndex]);

  const handleDragLeave = useCallback(() => {
    // Don't clear immediately to prevent flickering
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    handleDragEnd();
  }, [handleDragEnd]);

  // Touch support
  const touchStartPos = useRef<{ x: number; y: number } | null>(null);
  const touchDragIndex = useRef<number | null>(null);

  const handleTouchStart = useCallback((e: React.TouchEvent, index: number) => {
    const touch = e.touches[0];
    touchStartPos.current = { x: touch.clientX, y: touch.clientY };
    touchDragIndex.current = index;
    setDraggedIndex(index);
  }, []);

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    if (!touchStartPos.current || touchDragIndex.current === null || !containerRef.current) return;
    
    const touch = e.touches[0];
    const container = containerRef.current;
    const items = container.querySelectorAll('[data-draggable="true"]');
    
    items.forEach((item, index) => {
      const rect = item.getBoundingClientRect();
      if (
        touch.clientX >= rect.left &&
        touch.clientX <= rect.right &&
        touch.clientY >= rect.top &&
        touch.clientY <= rect.bottom
      ) {
        setDragOverIndex(index);
      }
    });
  }, []);

  const handleTouchEnd = useCallback(() => {
    handleDragEnd();
    touchStartPos.current = null;
    touchDragIndex.current = null;
  }, [handleDragEnd]);

  const getDragHandleProps = useCallback((index: number): DragHandleProps => ({
    onMouseDown: () => setDraggedIndex(index),
    onTouchStart: (e: React.TouchEvent) => handleTouchStart(e, index),
  }), [handleTouchStart]);

  return (
    <div 
      ref={containerRef}
      className={className}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      {items.map((item, index) => (
        <div
          key={item.id}
          data-draggable="true"
          draggable
          onDragStart={(e) => handleDragStart(e, index)}
          onDragEnd={handleDragEnd}
          onDragOver={(e) => handleDragOver(e, index)}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`
            transition-all duration-200
            ${draggedIndex === index ? 'opacity-50 scale-95' : ''}
            ${dragOverIndex === index && draggedIndex !== index ? (
              direction === 'vertical' ? 'translate-y-2 border-t-2 border-indigo-500' :
              direction === 'horizontal' ? 'translate-x-2 border-l-2 border-indigo-500' :
              'ring-2 ring-indigo-500 ring-offset-2'
            ) : ''}
          `}
        >
          {renderItem(item, index, draggedIndex === index, getDragHandleProps(index))}
        </div>
      ))}
    </div>
  );
}

// Drag handle component
export function DragHandle({ className = '' }: { className?: string }) {
  return (
    <div className={`cursor-grab active:cursor-grabbing ${className}`}>
      <svg className="w-5 h-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8h16M4 16h16" />
      </svg>
    </div>
  );
}
