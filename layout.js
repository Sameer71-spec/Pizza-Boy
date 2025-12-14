import './globals.css';

export const metadata = {
    title: "Paulo's Pizza & More",
    description: 'Delicious pizzas delivered to your door',
};

export default function RootLayout({ children }) {
    return (
        <html lang="en">
            <body>{children}</body>
        </html>
    );
}
