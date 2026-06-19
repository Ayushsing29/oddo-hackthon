import { useState } from 'react';
import Bus from './Bus';
import Plane from './Plane';
import Hotels from './Hotels';
import Currency from './Currency';
import Visa from './Visa';

const TABS = [
  { key: 'bus',      label: '🚌 Bus' },
  { key: 'plane',    label: '✈️ Plane' },
  { key: 'hotels',   label: '🏨 Hotels' },
  { key: 'currency', label: '💱 Currency' },
  { key: 'visa',     label: '🛂 Visa' },
];

export default function Services() {
  const [active, setActive] = useState('bus');

  return (
    <div>
      {/* Sub-tab bar */}
      <div className="services-tabbar">
        {TABS.map(t => (
          <button key={t.key}
            className={`services-tab${active === t.key ? ' services-tab-active' : ''}`}
            onClick={() => setActive(t.key)}>
            {t.label}
          </button>
        ))}
      </div>

      {/* Active tab content */}
      <div>
        {active === 'bus'      && <Bus />}
        {active === 'plane'    && <Plane />}
        {active === 'hotels'   && <Hotels />}
        {active === 'currency' && <Currency />}
        {active === 'visa'     && <Visa />}
      </div>
    </div>
  );
}
