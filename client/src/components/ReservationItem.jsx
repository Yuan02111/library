// src/components/ReservationItem.jsx
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { storage } from "../utils/storage";

export default function ReservationItem({ item }) {
  const navigate = useNavigate();

  // 取消预约逻辑
  const handleCancel = () => {
    if (window.confirm("确定要取消该预约吗？")) {
      const reservations = storage.getReservations();
      const updatedReservations = reservations.map((res) => 
        res.id === item.id ? { ...res, status: "canceled" } : res
      );
      storage.saveReservations(updatedReservations);
      window.dispatchEvent(new Event('storage')); // 触发存储事件更新列表
    }
  };

  // 签到（去使用）逻辑
  const handleUse = () => {
    const reservations = storage.getReservations();
    const signInTime = new Date();
    const reservationStartTime = new Date(`${item.date} ${item.time.start}`);
    // 判断是否迟到（超过预约开始时间15分钟）
    const isLate = signInTime > new Date(reservationStartTime.getTime() + 15 * 60 * 1000);

    // 更新预约记录
    const updatedReservations = reservations.map((res) => 
      res.id === item.id 
        ? { 
            ...res, 
            status: "completed", 
            signInTime: signInTime.toLocaleString(), 
            isLate: isLate 
          } 
        : res
    );
    storage.saveReservations(updatedReservations);
    
    // 提示并跳转个人中心
    alert(isLate ? "签到成功，但已迟到" : "签到成功");
    navigate('/personal');
  };

  // 删除预约记录逻辑
  const handleDelete = () => {
    if (window.confirm("确定要删除该预约记录吗？删除后不可恢复")) {
      const reservations = storage.getReservations();
      const updatedReservations = reservations.filter((res) => res.id !== item.id);
      storage.saveReservations(updatedReservations);
      window.dispatchEvent(new Event('storage'));
    }
  };

  // 判断是否可签到（待使用 + 在预约时段内）
  const canUse = 
    item.status === "pending" &&
    new Date() >= new Date(`${item.date} ${item.time.start}`) &&
    new Date() <= new Date(`${item.date} ${item.time.end}`);

  // 判断是否爽约（待使用 + 预约已结束 + 未签到）
  const reservationEndTime = new Date(`${item.date} ${item.time.end}`);
  const isAbsent = 
    item.status === "pending" &&
    reservationEndTime < new Date() &&
    !item.signInTime;

  // 判断是否可删除（已完成/已取消/已爽约）
  const canDelete = ["completed", "canceled"].includes(item.status) || isAbsent;

  // 全局统一样式（粉紫色调 + 适配 + 按钮hover固定）
  const styles = {
    // 卡片容器
    cardContainer: {
      width: "100%",
      height: "100%",
      padding: "20px",
      backgroundColor: "white",
      borderRadius: "12px",
      border: "1px solid #ede7f3",
      boxShadow: "0 2px 12px rgba(157, 101, 201, 0.08)",
      marginBottom: "16px",
      boxSizing: "border-box",
    },
    // 标题栏（座位号 + 状态）
    headerWrapper: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "flex-start",
      marginBottom: "16px",
    },
    seatTitle: {
      fontSize: "18px",
      fontWeight: 600,
      color: "#4a4063",
      margin: 0,
    },
    // 状态徽章
    statusBadge: {
      fontSize: "14px",
      padding: "6px 12px",
      borderRadius: "8px",
      fontWeight: 500,
      color: "white",
    },
    badgeAbsent: { backgroundColor: "#e53e3e" }, // 爽约-红色
    badgePending: { backgroundColor: "#9d65c9" }, // 待使用-主紫
    badgeCompleted: { backgroundColor: "#48bb78" }, // 已完成-绿色
    badgeCanceled: { backgroundColor: "#7b6d94" }, // 已取消-浅紫
    // 信息文本
    infoText: {
      display: "flex",
      alignItems: "center",
      gap: "8px",
      fontSize: "14px",
      color: "#7b6d94",
      margin: "8px 0",
    },
    // 提示文本
    lateTip: {
      display: "flex",
      alignItems: "center",
      gap: "8px",
      fontSize: "14px",
      color: "#ed8936",
      margin: "8px 0",
    },
    absentTip: {
      fontSize: "14px",
      color: "#e53e3e",
      fontWeight: 500,
      margin: "8px 0 16px 0",
    },
    // 备注信息
    noteText: {
      fontSize: "14px",
      color: "#4a4063",
      margin: "8px 0 16px 0",
    },
    noteLabel: {
      fontWeight: 600,
      color: "#7b6d94",
    },
    // 按钮组
    buttonGroup: {
      display: "flex",
      gap: "8px",
      width: "100%",
    },
    // 通用按钮样式
    button: {
      flex: 1,
      padding: "8px 0",
      borderRadius: "8px",
      border: "none",
      fontSize: "14px",
      fontWeight: 500,
      cursor: "pointer",
      boxShadow: "0 2px 8px rgba(0, 0, 0, 0.08)",
      transition: "background-color 0.2s ease",
    },
    // 去使用按钮
    useButton: {
      backgroundColor: "#48bb78",
      color: "white",
    },
    useButtonHover: {
      backgroundColor: "#38a169",
    },
    // 取消预约按钮
    cancelButton: {
      backgroundColor: "#e53e3e",
      color: "white",
    },
    cancelButtonHover: {
      backgroundColor: "#c53030",
    },
    // 删除按钮
    deleteButton: {
      backgroundColor: "white",
      color: "#e53e3e",
      border: "1px solid #e53e3e",
    },
    deleteButtonHover: {
      backgroundColor: "#e53e3e",
      color: "white",
    },
  };

  // 获取状态徽章样式和文本
  const getStatusConfig = () => {
    if (isAbsent) {
      return { style: styles.badgeAbsent, text: "已爽约" };
    }
    switch (item.status) {
      case "pending":
        return { style: styles.badgePending, text: "待使用" };
      case "completed":
        return { style: styles.badgeCompleted, text: "已完成" };
      case "canceled":
        return { style: styles.badgeCanceled, text: "已取消" };
      default:
        return { style: styles.badgePending, text: "未知状态" };
    }
  };

  const statusConfig = getStatusConfig();

  return (
    <div style={styles.cardContainer}>
      {/* 标题栏 */}
      <div style={styles.headerWrapper}>
        <h5 style={styles.seatTitle}>座位 {item.seatId}</h5>
        <span style={{ ...styles.statusBadge, ...statusConfig.style }}>
          {statusConfig.text}
        </span>
      </div>

      {/* 基础信息 */}
      <p style={styles.infoText}>
        <span>🏢</span> {item.room}
      </p>
      <p style={styles.infoText}>
        <span>📅</span> {item.date}
      </p>
      <p style={styles.infoText}>
        <span>⏰</span> {item.time.start}-{item.time.end}
      </p>

      {/* 签到时间 */}
      {item.signInTime && (
        <p style={styles.infoText}>
          <span>✅</span> 签到时间：{item.signInTime}
        </p>
      )}

      {/* 迟到提示 */}
      {item.isLate && (
        <p style={styles.lateTip}>
          <span>⚠️</span> 签到迟到
        </p>
      )}

      {/* 爽约提示 */}
      {isAbsent && (
        <p style={styles.absentTip}>
          ⚠️ 您未在预约时段内使用该座位，已标记为爽约
        </p>
      )}

      {/* 备注信息 */}
      {item.note && (
        <p style={styles.noteText}>
          <span style={styles.noteLabel}>备注：</span> {item.note}
        </p>
      )}

      {/* 按钮组 */}
      <div style={styles.buttonGroup}>
        {/* 去使用按钮 */}
        {canUse && (
          <button
            style={{ ...styles.button, ...styles.useButton }}
            onClick={handleUse}
            onMouseEnter={(e) => {
              e.target.style.backgroundColor = styles.useButtonHover.backgroundColor;
            }}
            onMouseLeave={(e) => {
              e.target.style.backgroundColor = styles.useButton.backgroundColor;
            }}
          >
            去使用
          </button>
        )}

        {/* 取消预约按钮 */}
        {item.status === "pending" && !canUse && !isAbsent && (
          <button
            style={{ ...styles.button, ...styles.cancelButton }}
            onClick={handleCancel}
            onMouseEnter={(e) => {
              e.target.style.backgroundColor = styles.cancelButtonHover.backgroundColor;
            }}
            onMouseLeave={(e) => {
              e.target.style.backgroundColor = styles.cancelButton.backgroundColor;
            }}
          >
            取消预约
          </button>
        )}

        {/* 删除记录按钮 */}
        {canDelete && (
          <button
            style={{ ...styles.button, ...styles.deleteButton }}
            onClick={handleDelete}
            onMouseEnter={(e) => {
              e.target.style.backgroundColor = styles.deleteButtonHover.backgroundColor;
              e.target.style.color = styles.deleteButtonHover.color;
            }}
            onMouseLeave={(e) => {
              e.target.style.backgroundColor = styles.deleteButton.backgroundColor;
              e.target.style.color = styles.deleteButton.color;
            }}
          >
            删除记录
          </button>
        )}
      </div>
    </div>
  );
}