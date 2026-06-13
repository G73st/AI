import { useState } from 'react'
import { Outlet, Link, useLocation } from 'react-router-dom'
import { Layout as AntLayout, Menu, Avatar, Dropdown, theme } from 'antd'
import {
  DashboardOutlined,
  ProjectOutlined,
  TeamOutlined,
  UserOutlined,
  CalendarOutlined,
  SettingOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
} from '@ant-design/icons'

const { Header, Sider, Content } = AntLayout

const menuItems = [
  { key: '/dashboard', icon: <DashboardOutlined />, label: <Link to="/dashboard">工作台</Link> },
  { key: '/projects', icon: <ProjectOutlined />, label: <Link to="/projects">招聘项目</Link> },
  { key: '/positions', icon: <TeamOutlined />, label: <Link to="/positions">岗位管理</Link> },
  { key: '/candidates', icon: <UserOutlined />, label: <Link to="/candidates">简历库</Link> },
  { key: '/interviews', icon: <CalendarOutlined />, label: <Link to="/interviews">面试管理</Link> },
]

export function Layout() {
  const [collapsed, setCollapsed] = useState(false)
  const location = useLocation()
  const { token } = theme.useToken()

  const userMenuItems = [
    { key: 'settings', label: '系统设置' },
    { key: 'logout', label: '退出登录' },
  ]

  return (
    <AntLayout className="min-h-screen">
      <Sider
        trigger={null}
        collapsible
        collapsed={collapsed}
        className="!bg-white"
        style={{
          boxShadow: '2px 0 8px rgba(0,0,0,0.05)',
        }}
      >
        <div
          className="h-16 flex items-center justify-center"
          style={{
            borderBottom: `1px solid ${token.colorBorderSecondary}`,
          }}
        >
          {collapsed ? (
            <span className="text-primary-600 font-bold text-xl">AI</span>
          ) : (
            <span className="text-primary-600 font-bold text-lg">AI 招聘管理系统</span>
          )}
        </div>
        <Menu
          mode="inline"
          selectedKeys={[location.pathname]}
          items={menuItems}
          className="border-r-0 !pt-4"
        />
      </Sider>

      <AntLayout>
        <Header
          className="!bg-white !px-6 flex justify-between items-center"
          style={{
            boxShadow: '0 1px 4px rgba(0,0,0,0.05)',
            paddingInline: 24,
          }}
        >
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="text-lg"
          >
            {collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
          </button>

          <div className="flex items-center gap-4">
            <Dropdown menu={{ items: userMenuItems }} placement="bottomRight">
              <div className="flex items-center gap-2 cursor-pointer">
                <Avatar style={{ backgroundColor: token.colorPrimary }}>
                  <UserOutlined />
                </Avatar>
                <span className="font-medium">管理员</span>
              </div>
            </Dropdown>
          </div>
        </Header>

        <Content className="m-6 p-6 bg-white rounded-xl" style={{ minHeight: 280 }}>
          <div className="animate-fade-in">
            <Outlet />
          </div>
        </Content>
      </AntLayout>
    </AntLayout>
  )
}
