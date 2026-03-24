import { useMemo, useState } from 'react';
import { usePortfolio } from './hooks/usePortfolio';
import { useStockData } from './hooks/useStockData';
import { useTheme } from './hooks/useTheme';
import { useExchangeRate } from './hooks/useExchangeRate';
import { isThaiTicker } from './data/mockStocks';
import {
  calcTotalValue, calcTotalGain, calcAllocations, calcPortfolioHistory,
} from './utils/calculations';
import Header from './components/layout/Header';
import SummaryBar from './components/layout/SummaryBar';
import AddPositionForm from './components/portfolio/AddPositionForm';
import PositionTable from './components/portfolio/PositionTable';
import AllocationPieChart from './components/charts/AllocationPieChart';
import PortfolioValueChart from './components/charts/PortfolioValueChart';
import StockHistoryChart from './components/charts/StockHistoryChart';
import CurrencyConverter from './components/CurrencyConverter';
import AlertManager from './components/alerts/AlertManager';
import AlertNotification from './components/alerts/AlertNotification';
import { usePriceAlerts } from './hooks/usePriceAlerts';
import { useStockNews } from './hooks/useStockNews';
import NewsFeed from './components/news/NewsFeed';

export default function App() {
  const { positions, addPosition, removePosition } = usePortfolio();
  const { priceMap, lastUpdated, refresh, errors } = useStockData(positions);
  const { theme, setTheme } = useTheme();
  const { rates, convert, loading: rateLoading, lastUpdated: rateUpdated, thbPerUsd } = useExchangeRate();
  const { alerts, triggered, addAlert, removeAlert, dismissTriggered, dismissAllTriggered, requestPermission } = usePriceAlerts(priceMap);
  const [selectedTicker, setSelectedTicker] = useState(null);

  const tickers = useMemo(() => [...new Set(positions.map(p => p.ticker))], [positions]);
  const { allNews, loading: newsLoading, refresh: refreshNews } = useStockNews(tickers);

  const totalValue = useMemo(() => calcTotalValue(positions, priceMap), [positions, priceMap]);
  const { absolute: totalGain, percent: totalGainPercent } = useMemo(
    () => calcTotalGain(positions, priceMap),
    [positions, priceMap]
  );
  const allocations = useMemo(() => calcAllocations(positions, priceMap), [positions, priceMap]);
  const portfolioHistory = useMemo(() => calcPortfolioHistory(positions, 365), [positions]);

  const selectedPosition = positions.find(p => p.ticker === selectedTicker);
  const hasThaiStocks = positions.some(p => isThaiTicker(p.ticker));

  return (
    <div className="min-h-screen bg-[var(--page-bg)] transition-colors duration-300">
      <Header
        onRefresh={refresh}
        lastUpdated={lastUpdated}
        errors={errors}
        hasThaiStocks={hasThaiStocks}
        theme={theme}
        setTheme={setTheme}
        positions={positions}
        priceMap={priceMap}
      />
      <SummaryBar
        totalValue={totalValue}
        totalGain={totalGain}
        totalGainPercent={totalGainPercent}
        positionCount={positions.length}
      />
      <div className="pb-8 space-y-4">
        <AddPositionForm onAdd={addPosition} />
        <PositionTable
          positions={positions}
          priceMap={priceMap}
          onRemove={removePosition}
          onViewChart={setSelectedTicker}
        />
        {positions.length > 0 && (
          <div className="px-6 grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-[var(--card-bg)] border border-[var(--card-border)] rounded-xl p-5 transition-colors">
              <h2 className="text-sm font-semibold text-[var(--text)] mb-3">การจัดสรรพอร์ต</h2>
              <AllocationPieChart allocations={allocations} />
            </div>
            <div className="bg-[var(--card-bg)] border border-[var(--card-border)] rounded-xl p-5 transition-colors">
              <h2 className="text-sm font-semibold text-[var(--text)] mb-3">มูลค่าพอร์ต</h2>
              <PortfolioValueChart history={portfolioHistory} />
            </div>
          </div>
        )}
        <div className="px-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          <AlertManager
            alerts={alerts}
            priceMap={priceMap}
            onAdd={addAlert}
            onRemove={removeAlert}
            onRequestPermission={requestPermission}
          />
          <CurrencyConverter rates={rates} convert={convert} loading={rateLoading} lastUpdated={rateUpdated} />
        </div>
        {positions.length > 0 && (
          <div className="px-6">
            <NewsFeed
              allNews={allNews}
              loading={newsLoading}
              onRefresh={refreshNews}
              tickers={tickers}
            />
          </div>
        )}
      </div>
      <AlertNotification
        triggered={triggered}
        onDismiss={dismissTriggered}
        onDismissAll={dismissAllTriggered}
      />
      {selectedTicker && (
        <StockHistoryChart
          ticker={selectedTicker}
          purchasePrice={selectedPosition?.purchasePrice}
          onClose={() => setSelectedTicker(null)}
        />
      )}
    </div>
  );
}
