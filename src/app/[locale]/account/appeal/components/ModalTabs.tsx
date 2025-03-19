type TabsProps = {
  tabs: string[];
  activeTab: number;
  setActiveTab: (index: number) => void;
};

export const ModalTabs = ({ tabs, activeTab, setActiveTab }: TabsProps) => {
  return (
    <div className="flex gap-4 overflow-x-auto py-6 border-b pl-6">
      <ul className="flex justify-between items center gap-4">
        {tabs.map((tab, index) => (
          <li key={index} className="group">
            <button
              onClick={() => setActiveTab(index)}
              className={`relative text-[16px] font-medium transition duration-300 whitespace-nowrap ${
                activeTab === index ? "text-[#000000]" : "text-[#767E8C]"
              } group-hover:text-[#000000]`}
            >
              {tab}
              <span
                className={`absolute bottom-[-24px] left-0 w-full h-[4px] bg-[#0162DD] rounded-t-full scale-0 transition-all duration-300 ${
                  activeTab === index ? "scale-100" : ""
                } group-hover:scale-100`}
              ></span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
};
