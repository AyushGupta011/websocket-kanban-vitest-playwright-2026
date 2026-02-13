import "@testing-library/jest-dom";

// Mock ResizeObserver for Chart.js
global.ResizeObserver = class ResizeObserver {
    observe() { }
    unobserve() { }
    disconnect() { }
};

// Mock HTMLCanvasElement.getContext for Chart.js if needed (though ResizeObserver is often enough)
// If Chart.js still fails, we might need more mocks.
HTMLCanvasElement.prototype.getContext = () => {
    return {
        fillStyle: "",
        fillRect: () => { },
    };
};
