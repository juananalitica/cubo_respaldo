// Exportar las vistas del nuevo sidebar
export { AlertsView } from './Alerts/AlertsView.js';
export { FunnelView } from './Funnel/FunnelView.js';
export { BalancesView } from './Balances/BalancesView.js';
export { ChannelsView } from './Channels/ChannelsView.js';
export { ActiveView } from './Active/ActiveView.js';
export { DefaultedView } from './Defaulted/DefaultedView.js';
export { TacticalView } from './Tactical/TacticalView.js';
export { HistoricalView } from './Historical/HistoricalView.js';
export { BoardClosureView } from './BoardClosure/BoardClosureView.js';
export { DefaultView } from './Default/DefaultView.js';

// Mapa de vistas por sección
export const VIEWS_MAP = {
    alerts: 'AlertsView',
    balances: 'BalancesView',
    funnel: 'FunnelView',
    channels: 'ChannelsView',
    active: 'ActiveView',
    defaulted: 'DefaultedView',
    tactical: 'TacticalView',
    historical: 'HistoricalView',
    boardclosure: 'BoardClosureView',
};

// Función para obtener la vista correspondiente
export const getViewForSection = (sectionId) => {
    const viewName = VIEWS_MAP[sectionId];
    if (viewName) {
        return { [viewName]: true };
    }
    return { DefaultView: true };
};