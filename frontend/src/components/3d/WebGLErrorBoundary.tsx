'use client';

import React, { Component, ReactNode, useState, useEffect } from 'react';
import { RefreshCw, Sparkles } from 'lucide-react';

interface ErrorBoundaryProps {
  children: ReactNode;
  fallbackTitle?: string;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

function checkWebGLSupport(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    const canvas = document.createElement('canvas');
    const gl =
      canvas.getContext('webgl2') ||
      canvas.getContext('webgl') ||
      canvas.getContext('experimental-webgl');
    return Boolean(gl);
  } catch {
    return false;
  }
}

function WinterSceneFallback({
  title = 'Chế độ tiết kiệm đồ họa',
  onRetry,
}: {
  title?: string;
  onRetry: () => void;
}) {
  return (
    <div
      role="region"
      aria-label={title}
      className="absolute inset-0 w-full h-full flex flex-col items-center justify-center lg:pl-[38%] px-6 text-center overflow-hidden bg-[radial-gradient(ellipse_at_50%_38%,#0F2242_0%,#071124_52%,#040A16_100%)]"
    >
      {/* Decorative Ambient Tree Silhouette */}
      <div
        aria-hidden="true"
        className="w-40 h-40 rounded-full bg-[radial-gradient(circle,rgba(248,173,30,0.25)_0%,rgba(177,30,49,0.12)_55%,transparent_75%)] flex items-center justify-center mb-4"
      >
        <div className="w-20 h-20 rounded-3xl bg-[#0E2240] border border-[#EED6BB]/25 flex items-center justify-center shadow-2xl">
          <Sparkles className="w-9 h-9 text-[#F8AD1E]" />
        </div>
      </div>

      <p className="font-baloo font-bold text-base text-[#EED6BB] mb-1">{title}</p>
      <p className="text-xs sm:text-sm text-[#EED6BB]/75 max-w-xs mb-4 leading-relaxed">
        Trình duyệt đang tạm tắt tăng tốc phần cứng 3D. Bạn vẫn có thể khám phá cây cộng đồng và gửi thiệp chúc bình thường.
      </p>

      <button
        type="button"
        onClick={onRetry}
        className="inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2 rounded-full bg-[#166138] hover:bg-[#1a7343] text-[#EED6BB] text-xs font-baloo font-bold border border-[#EED6BB]/30 transition cursor-pointer"
      >
        <RefreshCw className="w-3.5 h-3.5 text-[#F8AD1E]" />
        <span>Thử tải lại khung cảnh 3D</span>
      </button>
    </div>
  );
}

class CanvasErrorBoundaryInner extends Component<
  ErrorBoundaryProps & { onReset: () => void },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error) {
    console.warn('3D Canvas fallback triggered:', error.message);
  }

  render() {
    if (this.state.hasError) {
      return (
        <WinterSceneFallback
          title={this.props.fallbackTitle}
          onRetry={() => {
            this.setState({ hasError: false });
            this.props.onReset();
          }}
        />
      );
    }
    return this.props.children;
  }
}

export function WebGLErrorBoundary({
  children,
  fallbackTitle,
}: ErrorBoundaryProps) {
  const [webglSupported, setWebglSupported] = useState(true);
  const [contextLost, setContextLost] = useState(false);
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    setWebglSupported(checkWebGLSupport());
  }, [retryKey]);

  if (!webglSupported || contextLost) {
    return (
      <WinterSceneFallback
        title={fallbackTitle}
        onRetry={() => {
          setContextLost(false);
          setWebglSupported(true);
          setRetryKey((k) => k + 1);
        }}
      />
    );
  }

  return (
    <CanvasErrorBoundaryInner
      key={retryKey}
      fallbackTitle={fallbackTitle}
      onReset={() => setRetryKey((k) => k + 1)}
    >
      {children}
    </CanvasErrorBoundaryInner>
  );
}

