import React, { useMemo, useState } from 'react';

const ChildComponent = ({ onButtonClick }) => {
  console.log('ChildComponent rendered');
  return <button onClick={onButtonClick}>Click me</button>;
};

const ItemList = ({ items, shouldHighlight }) => {
    console.log('ItemList rendered');
  return (
    <ul>
      {items.map((item, index) => (
        <li key={index} style={{ color: shouldHighlight(item) ? 'red' : 'black' }}>
          {item}
        </li>
      ))}
    </ul>
  );
};

const ParentComponent = () => {
  const [filter, setFilter] = useState('');

  const shouldHighlight = useMemo(() => {
    return (item) => {
      return item.includes(filter);
    };
  }, [filter]);
//   const shouldHighlight = useCallback(
//     (item) => {
//       console.log('useCallback: shouldHighlight function created');
//       return item.includes(filter);
//     },
//     [filter]
//   ); 


  return (
    <div>
      <input
        type="text"
        value={filter}
        onChange={(e) => setFilter(e.target.value)}
        placeholder="Filter items"
      />
      <ItemList items={['apple', 'banana', 'cherry']} shouldHighlight={shouldHighlight} />
    </div>
  );
};

export default ParentComponent;
