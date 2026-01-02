import styles from './components.module.css';

export interface HistoryTabNavigationProps {
    activeTab: 'ADD' | 'LIST';
    onTabChange: (tab: 'ADD' | 'LIST') => void;
}

export function HistoryTabNavigation({ activeTab, onTabChange }: HistoryTabNavigationProps) {
    return (
        <div className={styles.tabContainer}>
            <button
                onClick={() => onTabChange('ADD')}
                className={`${styles.tab} ${activeTab === 'ADD' ? styles.tabActive : ''}`}
            >
                ADD
            </button>
            <button
                onClick={() => onTabChange('LIST')}
                className={`${styles.tab} ${activeTab === 'LIST' ? styles.tabActive : ''}`}
            >
                LIST
            </button>
        </div>
    );
}
