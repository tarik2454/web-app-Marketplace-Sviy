import React from 'react';

type TProps = {
  settings: string;
};

const Ellipse = ({ settings }: TProps) => {
  return <div className={`absolute z-[-3] rounded-[100%] ${settings}`} />;
};

export default Ellipse;
