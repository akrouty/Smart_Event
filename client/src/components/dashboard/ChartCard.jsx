import { Box, Card, Heading, Text } from "@chakra-ui/react";
import { motion } from "framer-motion";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useColorModeValue } from "../ui/color-mode";
import formatPrice from "../../utils/formatPrice";

const colors = ["#35d0a7", "#f2b84b", "#818cf8", "#f87171", "#60a5fa", "#a78bfa"];
const MotionCard = motion.create(Card.Root);

export default function ChartCard({ title, data = [], type = "area", xKey = "month", yKey = "revenue" }) {
  const hasData = Array.isArray(data) && data.length > 0;
  const axisColor = useColorModeValue("#5b6472", "#aab3c2");
  const tooltipBg = useColorModeValue("#ffffff", "#111722");
  const tooltipText = useColorModeValue("#111827", "#f7f8fb");
  const tooltipBorder = useColorModeValue("rgba(15,23,42,0.14)", "rgba(255,255,255,0.10)");
  const areaFill = useColorModeValue("rgba(15,159,122,0.18)", "rgba(53,208,167,0.22)");
  const tooltipFormatter = (value, name) => (String(name).toLowerCase().includes("revenue") ? formatPrice(value) : value);

  return (
    <MotionCard
      variant="outline"
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -3, scale: 1.01 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
    >
      <Card.Body gap="4">
        <Heading size="md">{title}</Heading>
        {!hasData ? (
          <Box h="240px" display="grid" placeItems="center">
            <Text color="app.muted">No data yet</Text>
          </Box>
        ) : (
          <Box h="260px">
            <ResponsiveContainer width="100%" height="100%">
              {type === "bar" ? (
                <BarChart data={data}>
                  <XAxis dataKey={xKey} stroke={axisColor} fontSize={12} />
                  <YAxis stroke={axisColor} fontSize={12} />
                  <Tooltip formatter={tooltipFormatter} contentStyle={{ background: tooltipBg, border: `1px solid ${tooltipBorder}`, color: tooltipText }} />
                  <Bar dataKey={yKey} fill="#35d0a7" radius={[6, 6, 0, 0]} isAnimationActive animationDuration={800} animationEasing="ease-out" />
                </BarChart>
              ) : type === "pie" ? (
                <PieChart>
                  <Pie data={data} dataKey={yKey} nameKey={xKey} outerRadius={88} label isAnimationActive animationDuration={800} animationEasing="ease-out">
                    {data.map((_, index) => <Cell key={index} fill={colors[index % colors.length]} />)}
                  </Pie>
                  <Tooltip formatter={tooltipFormatter} contentStyle={{ background: tooltipBg, border: `1px solid ${tooltipBorder}`, color: tooltipText }} />
                </PieChart>
              ) : (
                <AreaChart data={data}>
                  <XAxis dataKey={xKey} stroke={axisColor} fontSize={12} />
                  <YAxis stroke={axisColor} fontSize={12} />
                  <Tooltip formatter={tooltipFormatter} contentStyle={{ background: tooltipBg, border: `1px solid ${tooltipBorder}`, color: tooltipText }} />
                  <Area type="monotone" dataKey={yKey} stroke="#35d0a7" fill={areaFill} isAnimationActive animationDuration={800} animationEasing="ease-out" />
                </AreaChart>
              )}
            </ResponsiveContainer>
          </Box>
        )}
      </Card.Body>
    </MotionCard>
  );
}
