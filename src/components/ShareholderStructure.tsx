import { useEffect, useState } from 'react';
import axios from 'axios';
import { Table, Typography } from 'antd';
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import './ShareholderStructure.scss';

const { Text } = Typography;

interface Shareholder {
  holder: string;
  share_percent: string;
}

interface ApiResponse {
  SBER: Shareholder[];
}

export const ShareholderStructure: React.FC = () => {
  const [data, setData] = useState<Shareholder[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await axios.get<ApiResponse>('/data.json');
        const rawData = response.data.SBER;

        const uniqueData = Array.from(
          rawData
            .reduce(
              (map, item) => map.set(item.holder, item),
              new Map<string, Shareholder>()
            )
            .values()
        );

        const total = uniqueData.reduce(
          (sum, item) => sum + parseFloat(item.share_percent),
          0
        );
        if (total !== 100) {
          console.warn(`Data sum is not 100%: ${total}`);
        }

        setData(uniqueData);
      } catch (err) {
        setError('Failed to load data');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const currentDate = new Date().toLocaleDateString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });

  const COLORS = [
    '#0088FE',
    '#00C49F',
    '#FFBB28',
    '#FF8042',
    '#A569BD',
    '#E74C3C',
  ];

  const columns = [
    {
      title: 'Держатель акции',
      dataIndex: 'holder',
      key: 'holder',
    },
    {
      title: '% Доли',
      dataIndex: 'share_percent',
      key: 'share_percent',
      render: (value: string) => `${parseFloat(value).toFixed(2)} %`,
    },
  ];

  if (loading) return <Text>Loading...</Text>;
  if (error) return <Text type="danger">{error}</Text>;

  return (
    <div className="shareholder-structure">
      <h3 className="title">Структура акционеров</h3>
      <div className="content">
        <div className="table-section">
          <Table
            columns={columns}
            dataSource={data}
            pagination={false}
            rowKey="holder"
            bordered
          />
          <p className="date">
            Дата последнего обновления этой структуры: {currentDate}
          </p>
        </div>
        <div className="chart-section">
          <ResponsiveContainer width="100%">
            <PieChart>
              <Pie
                data={data}
                dataKey={(entry) => parseFloat(entry.share_percent)}
                nameKey="holder"
                cx="50%"
                cy="50%"
                innerRadius="40%"
                outerRadius="80%"
                labelLine={false}
                label={false}
                cursor="pointer"
              >
                {data.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={COLORS[index % COLORS.length]}
                  />
                ))}
              </Pie>
              <Tooltip
                formatter={(value: string) =>
                  `${parseFloat(value).toFixed(2)} %`
                }
              />
              <Legend
                layout="vertical"
                align="right"
                verticalAlign="top"
                iconType="circle"
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
