import { ROUTES } from '../app/router/routes';
import type { ranges } from '../widgets/PriceChart';

export const nav = [
    ['Dashboard', 'dashboard', ROUTES.DASHBOARD],
    ['Price Alerts', 'bell', ROUTES.ALERTS],
    ['AI Insights', 'sparkle', ROUTES.INSIGHTS],
    ['Collections', 'folder', ROUTES.COLLECTIONS],
    ['Settings', 'settings', ROUTES.SETTINGS],
] as const;

export type View = (typeof nav)[number][0];

export type Art = 'headphones' | 'mouse' | 'console' | 'buds' | 'camera' | 'box';
export const channels = [
    ['Web Push', 'bell'],
    ['Telegram Bot', 'send'],
    ['Email', 'mail'],
] as const;
export type Channel = (typeof channels)[number][0];
export type TrackingRule = {
    url: URL;
    method: 'ai' | 'css';
    selector?: string;
    condition: 'below' | 'at-or-below';
    target: number;
    restock: boolean;
    channels: Channel[];
};
export type Item = {
    id: number;
    name: string;
    store: string;
    price: number | null;
    target: number;
    original?: number;
    stock: boolean;
    art: Art;
    alert: boolean;
    checked?: number;
    rule?: TrackingRule;
};
export type Filter = 'All Items' | 'Target Reached' | 'Out of Stock';
export const filters: Filter[] = ['All Items', 'Target Reached', 'Out of Stock'];
export type Range = (typeof ranges)[number];
export const initial: Item[] = [
    {
        id: 1,
        name: 'Sony WH-1000XM5 Headphones',
        store: 'amazon.com',
        price: 298,
        target: 300,
        original: 349,
        stock: true,
        art: 'headphones',
        alert: true,
    },
    {
        id: 2,
        name: 'Logitech MX Master 3S',
        store: 'bestbuy.com',
        price: 89.99,
        target: 79.99,
        stock: true,
        art: 'mouse',
        alert: false,
    },
    {
        id: 3,
        name: 'Nintendo Switch OLED',
        store: 'target.com',
        price: 349.99,
        target: 299.99,
        stock: false,
        art: 'console',
        alert: true,
    },
    {
        id: 4,
        name: 'Apple AirPods Pro (2nd Gen)',
        store: 'amazon.com',
        price: 199.99,
        target: 189,
        stock: true,
        art: 'buds',
        alert: false,
    },
    {
        id: 5,
        name: 'GoPro HERO13 Bundle',
        store: 'bestbuy.com',
        price: 509,
        target: 520,
        original: 599,
        stock: true,
        art: 'camera',
        alert: true,
    },
    {
        id: 6,
        name: 'Dyson V12 Detect Slim',
        store: 'target.com',
        price: 439,
        target: 450,
        original: 499,
        stock: true,
        art: 'box',
        alert: false,
    },
    {
        id: 7,
        name: 'Garmin Forerunner 265',
        store: 'amazon.com',
        price: 359,
        target: 350,
        original: 399,
        stock: true,
        art: 'box',
        alert: false,
    },
    {
        id: 8,
        name: 'LG UltraGear OLED Monitor',
        store: 'bestbuy.com',
        price: 716.5,
        target: 750,
        original: 888,
        stock: true,
        art: 'box',
        alert: true,
    },
    ...[
        'Kindle Paperwhite',
        'Anker 737 Power Bank',
        'Samsung T7 Shield',
        'Bose SoundLink Flex',
        'Keychron K2',
        'Razer Kiyo Pro',
        'JBL Charge 5',
        'Elgato Stream Deck',
        'Eero 6+ Mesh Wi-Fi',
        'ASUS ProArt Display',
        'Fujifilm Instax Mini 12',
        'Sennheiser Momentum 4',
        'Google Nest Hub',
        'SanDisk Extreme SSD',
        'Tile Pro Tracker',
        'Philips Hue Starter Kit',
    ].map(
        (name, i): Item => ({
            id: i + 9,
            name,
            store: ['amazon.com', 'bestbuy.com', 'target.com'][i % 3],
            price: 64.99 + i * 13,
            target: 55 + i * 13,
            stock: i % 6 !== 0,
            art: i === 10 ? 'camera' : i === 11 ? 'headphones' : 'box',
            alert: false,
        }),
    ),
];
