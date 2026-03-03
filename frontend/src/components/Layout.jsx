import React from 'react';

const Layout = ({ children, title }) => {
    return (
        <div className="min-h-screen bg-gray-900 text-white p-8">
            <header className="mb-8 border-b border-gray-700 pb-4">
                <h1 className="text-4xl font-bold text-yellow-400" tabIndex="0">
                    {title}
                </h1>
            </header>
            <main role="main" aria-live="polite">
                {children}
            </main>
        </div>
    );
};

export default Layout;
