#!/bin/bash

# Docmost 标签功能 API 测试脚本
# 使用方法: ./test-tag-api.sh

# 配置
BASE_URL="http://localhost:3000"
AUTH_TOKEN="YOUR_JWT_TOKEN_HERE"

# 颜色输出
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# 辅助函数
print_success() {
    echo -e "${GREEN}✓ $1${NC}"
}

print_error() {
    echo -e "${RED}✗ $1${NC}"
}

print_info() {
    echo -e "${YELLOW}ℹ $1${NC}"
}

print_section() {
    echo ""
    echo "=========================================="
    echo "$1"
    echo "=========================================="
}

# 检查 jq 是否安装
if ! command -v jq &> /dev/null; then
    print_error "jq 未安装，请先安装 jq: brew install jq (macOS) 或 apt-get install jq (Linux)"
    exit 1
fi

# 检查服务器是否运行
print_section "检查服务器状态"
if curl -s "${BASE_URL}/health" > /dev/null 2>&1; then
    print_success "服务器正在运行"
else
    print_error "无法连接到服务器 ${BASE_URL}"
    exit 1
fi

# 1. 创建标签
print_section "1. 创建标签"

print_info "创建标签: 重要"
TAG1_RESPONSE=$(curl -s -X POST "${BASE_URL}/tags" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ${AUTH_TOKEN}" \
  -d '{
    "name": "重要",
    "color": "#FF5733"
  }')

TAG1_ID=$(echo $TAG1_RESPONSE | jq -r '.id')
if [ "$TAG1_ID" != "null" ] && [ -n "$TAG1_ID" ]; then
    print_success "标签创建成功: ID = $TAG1_ID"
else
    print_error "标签创建失败"
    echo $TAG1_RESPONSE | jq '.'
fi

print_info "创建标签: 待办"
TAG2_RESPONSE=$(curl -s -X POST "${BASE_URL}/tags" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ${AUTH_TOKEN}" \
  -d '{
    "name": "待办",
    "color": "#3498DB"
  }')

TAG2_ID=$(echo $TAG2_RESPONSE | jq -r '.id')
if [ "$TAG2_ID" != "null" ] && [ -n "$TAG2_ID" ]; then
    print_success "标签创建成功: ID = $TAG2_ID"
else
    print_error "标签创建失败"
    echo $TAG2_RESPONSE | jq '.'
fi

print_info "创建标签: 已完成"
TAG3_RESPONSE=$(curl -s -X POST "${BASE_URL}/tags" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer ${AUTH_TOKEN}" \
  -d '{
    "name": "已完成",
    "color": "#2ECC71"
  }')

TAG3_ID=$(echo $TAG3_RESPONSE | jq -r '.id')
if [ "$TAG3_ID" != "null" ] && [ -n "$TAG3_ID" ]; then
    print_success "标签创建成功: ID = $TAG3_ID"
else
    print_error "标签创建失败"
    echo $TAG3_RESPONSE | jq '.'
fi

# 2. 获取所有标签
print_section "2. 获取所有标签"

TAGS_RESPONSE=$(curl -s -X GET "${BASE_URL}/tags?page=1&limit=10" \
  -H "Authorization: Bearer ${AUTH_TOKEN}")

TAG_COUNT=$(echo $TAGS_RESPONSE | jq '.items | length')
print_success "获取到 $TAG_COUNT 个标签"
echo $TAGS_RESPONSE | jq '.items[] | {id, name, color}'

# 3. 获取单个标签
print_section "3. 获取单个标签"

if [ -n "$TAG1_ID" ] && [ "$TAG1_ID" != "null" ]; then
    TAG_DETAIL=$(curl -s -X GET "${BASE_URL}/tags/${TAG1_ID}" \
      -H "Authorization: Bearer ${AUTH_TOKEN}")

    TAG_NAME=$(echo $TAG_DETAIL | jq -r '.name')
    if [ "$TAG_NAME" == "重要" ]; then
        print_success "标签详情获取成功"
        echo $TAG_DETAIL | jq '.'
    else
        print_error "标签详情获取失败"
    fi
fi

# 4. 更新标签
print_section "4. 更新标签"

if [ -n "$TAG1_ID" ] && [ "$TAG1_ID" != "null" ]; then
    UPDATE_RESPONSE=$(curl -s -X PUT "${BASE_URL}/tags/${TAG1_ID}" \
      -H "Content-Type: application/json" \
      -H "Authorization: Bearer ${AUTH_TOKEN}" \
      -d '{
        "name": "非常重要",
        "color": "#FF0000"
      }')

    UPDATED_NAME=$(echo $UPDATE_RESPONSE | jq -r '.name')
    if [ "$UPDATED_NAME" == "非常重要" ]; then
        print_success "标签更新成功"
        echo $UPDATE_RESPONSE | jq '.'
    else
        print_error "标签更新失败"
    fi
fi

# 5. 为页面添加标签（需要提供实际的 PAGE_ID）
print_section "5. 页面标签操作"

print_info "请提供一个页面ID来测试页面标签功能"
read -p "输入页面ID (或按回车跳过): " PAGE_ID

if [ -n "$PAGE_ID" ]; then
    # 5.1 为页面添加标签
    print_info "为页面添加标签"

    if [ -n "$TAG1_ID" ] && [ "$TAG1_ID" != "null" ]; then
        ADD_TAG_RESPONSE=$(curl -s -X POST "${BASE_URL}/tags/page/${PAGE_ID}/add/${TAG1_ID}" \
          -H "Authorization: Bearer ${AUTH_TOKEN}")

        print_success "标签添加成功"
    fi

    if [ -n "$TAG2_ID" ] && [ "$TAG2_ID" != "null" ]; then
        curl -s -X POST "${BASE_URL}/tags/page/${PAGE_ID}/add/${TAG2_ID}" \
          -H "Authorization: Bearer ${AUTH_TOKEN}" > /dev/null
        print_success "标签添加成功"
    fi

    # 5.2 获取页面的所有标签
    print_info "获取页面的所有标签"
    PAGE_TAGS=$(curl -s -X GET "${BASE_URL}/tags/page/${PAGE_ID}" \
      -H "Authorization: Bearer ${AUTH_TOKEN}")

    PAGE_TAG_COUNT=$(echo $PAGE_TAGS | jq 'length')
    print_success "页面有 $PAGE_TAG_COUNT 个标签"
    echo $PAGE_TAGS | jq '.[] | {id, name, color}'

    # 5.3 批量设置页面标签
    print_info "批量设置页面标签"
    if [ -n "$TAG1_ID" ] && [ -n "$TAG2_ID" ] && [ -n "$TAG3_ID" ]; then
        SET_TAGS_RESPONSE=$(curl -s -X POST "${BASE_URL}/tags/page/${PAGE_ID}/set" \
          -H "Content-Type: application/json" \
          -H "Authorization: Bearer ${AUTH_TOKEN}" \
          -d "{
            \"tagIds\": [\"${TAG1_ID}\", \"${TAG2_ID}\", \"${TAG3_ID}\"]
          }")

        print_success "批量设置标签成功"
    fi

    # 5.4 再次获取页面标签验证
    print_info "验证批量设置结果"
    PAGE_TAGS_AFTER=$(curl -s -X GET "${BASE_URL}/tags/page/${PAGE_ID}" \
      -H "Authorization: Bearer ${AUTH_TOKEN}")

    PAGE_TAG_COUNT_AFTER=$(echo $PAGE_TAGS_AFTER | jq 'length')
    print_success "页面现在有 $PAGE_TAG_COUNT_AFTER 个标签"
    echo $PAGE_TAGS_AFTER | jq '.[] | {id, name, color}'

    # 5.5 从页面移除一个标签
    print_info "从页面移除标签"
    if [ -n "$TAG3_ID" ] && [ "$TAG3_ID" != "null" ]; then
        curl -s -X DELETE "${BASE_URL}/tags/page/${PAGE_ID}/remove/${TAG3_ID}" \
          -H "Authorization: Bearer ${AUTH_TOKEN}" > /dev/null
        print_success "标签移除成功"
    fi

    # 5.6 获取页面信息（包含标签）
    print_info "获取页面信息（包含标签）"
    PAGE_INFO=$(curl -s -X POST "${BASE_URL}/pages/info" \
      -H "Content-Type: application/json" \
      -H "Authorization: Bearer ${AUTH_TOKEN}" \
      -d "{\"pageId\": \"${PAGE_ID}\"}")

    PAGE_TITLE=$(echo $PAGE_INFO | jq -r '.title')
    PAGE_TAGS_IN_INFO=$(echo $PAGE_INFO | jq '.tags')

    print_success "页面标题: $PAGE_TITLE"
    print_info "页面标签:"
    echo $PAGE_TAGS_IN_INFO | jq '.[] | {id, name, color}'
else
    print_info "跳过页面标签测试"
fi

# 6. 获取标签使用统计
print_section "6. 标签使用统计"

if [ -n "$TAG1_ID" ] && [ "$TAG1_ID" != "null" ]; then
    USAGE_RESPONSE=$(curl -s -X GET "${BASE_URL}/tags/${TAG1_ID}/usage" \
      -H "Authorization: Bearer ${AUTH_TOKEN}")

    USAGE_COUNT=$(echo $USAGE_RESPONSE | jq -r '.count')
    print_success "标签使用次数: $USAGE_COUNT"

    # 获取使用该标签的所有页面
    PAGES_RESPONSE=$(curl -s -X GET "${BASE_URL}/tags/${TAG1_ID}/pages" \
      -H "Authorization: Bearer ${AUTH_TOKEN}")

    PAGE_IDS=$(echo $PAGES_RESPONSE | jq -r '.pageIds[]')
    print_info "使用该标签的页面:"
    echo "$PAGE_IDS"
fi

# 7. 删除标签
print_section "7. 删除标签"

print_info "是否要删除测试创建的标签？(y/n)"
read -p "输入选择: " DELETE_CHOICE

if [ "$DELETE_CHOICE" == "y" ] || [ "$DELETE_CHOICE" == "Y" ]; then
    if [ -n "$TAG3_ID" ] && [ "$TAG3_ID" != "null" ]; then
        curl -s -X DELETE "${BASE_URL}/tags/${TAG3_ID}" \
          -H "Authorization: Bearer ${AUTH_TOKEN}" > /dev/null
        print_success "标签删除成功: $TAG3_ID"
    fi

    # 验证删除
    TAGS_AFTER_DELETE=$(curl -s -X GET "${BASE_URL}/tags?page=1&limit=10" \
      -H "Authorization: Bearer ${AUTH_TOKEN}")

    TAG_COUNT_AFTER=$(echo $TAGS_AFTER_DELETE | jq '.items | length')
    print_success "删除后剩余 $TAG_COUNT_AFTER 个标签"
else
    print_info "保留所有测试标签"
fi

# 8. 测试总结
print_section "测试总结"

print_success "所有 API 测试完成！"
print_info "创建的标签 ID:"
echo "  - TAG1: $TAG1_ID (非常重要)"
echo "  - TAG2: $TAG2_ID (待办)"
echo "  - TAG3: $TAG3_ID (已完成)"

print_info "提示: 请记录这些 ID 以便后续使用或清理"
