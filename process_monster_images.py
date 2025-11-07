#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
怪物图片批处理脚本
功能：
1. 水平镜像翻转
2. 调整尺寸（普通小怪128×128px，Boss怪物256×256px）
3. 保存到 assets/images/monsters/ 目录
"""

from PIL import Image
import os
from pathlib import Path

# 配置
SOURCE_DIR = "origin_pic"  # 原始图片目录
TARGET_DIR = "assets/images/monsters"  # 目标目录

# Boss怪物列表（文件名前缀包含boss的）
BOSS_MONSTERS = [
    "monster_boss_yezhuking.png",
    "monster_boss_shuangtoumo.png",
    "monster_boss_yanmolingzhu.png",
    "monster_boss_hanbingjulong.png",
    "monster_boss_anyingmojun.png",
    "monster_boss_hundunmoshen.png"
]

# 尺寸配置
NORMAL_SIZE = (128, 128)  # 普通小怪尺寸
BOSS_SIZE = (256, 256)    # Boss怪物尺寸


def process_image(input_path, output_path, target_size, flip=True):
    """
    处理单张图片
    
    Args:
        input_path: 输入图片路径
        output_path: 输出图片路径
        target_size: 目标尺寸 (width, height)
        flip: 是否水平翻转，默认True
    """
    try:
        # 打开图片
        img = Image.open(input_path)
        
        # 水平镜像翻转
        if flip:
            img = img.transpose(Image.FLIP_LEFT_RIGHT)
        
        # 调整尺寸（使用高质量重采样）
        img_resized = img.resize(target_size, Image.Resampling.LANCZOS)
        
        # 保存图片
        img_resized.save(output_path, 'PNG', optimize=True)
        
        return True
    except Exception as e:
        print(f"[错误] 处理失败 {input_path}: {e}")
        return False


def main():
    """主函数 - 批量处理所有怪物图片"""
    
    print("开始批量处理怪物图片素材...")
    print("=" * 60)
    
    # 确保目标目录存在
    os.makedirs(TARGET_DIR, exist_ok=True)
    
    # 获取所有PNG文件
    source_path = Path(SOURCE_DIR)
    if not source_path.exists():
        print(f"[错误] 源目录不存在 {SOURCE_DIR}")
        return
    
    png_files = list(source_path.glob("*.png"))
    
    if not png_files:
        print(f"[错误] 在 {SOURCE_DIR} 目录中没有找到PNG文件")
        return
    
    print(f"[信息] 找到 {len(png_files)} 个图片文件")
    print()
    
    # 统计
    success_count = 0
    fail_count = 0
    boss_count = 0
    normal_count = 0
    
    # 处理每个文件
    for input_file in sorted(png_files):
        filename = input_file.name
        output_file = Path(TARGET_DIR) / filename
        
        # 判断是否为Boss
        is_boss = filename in BOSS_MONSTERS
        target_size = BOSS_SIZE if is_boss else NORMAL_SIZE
        
        # 处理图片
        print(f"[处理] {filename}")
        print(f"   类型: {'Boss怪物' if is_boss else '普通小怪'}")
        print(f"   尺寸: {target_size[0]}x{target_size[1]}px")
        
        success = process_image(
            input_path=input_file,
            output_path=output_file,
            target_size=target_size,
            flip=True
        )
        
        if success:
            print(f"   [成功] 保存到: {output_file}")
            success_count += 1
            if is_boss:
                boss_count += 1
            else:
                normal_count += 1
        else:
            fail_count += 1
        
        print()
    
    # 输出统计信息
    print("=" * 60)
    print("[统计] 处理完成统计：")
    print(f"   [成功] {success_count} 个")
    print(f"      - 普通小怪: {normal_count} 个 (128x128px)")
    print(f"      - Boss怪物: {boss_count} 个 (256x256px)")
    if fail_count > 0:
        print(f"   [失败] {fail_count} 个")
    print()
    print(f"[完成] 所有图片已保存到: {TARGET_DIR}/")
    print()
    
    # 列出所有生成的文件
    print("[列表] 生成的文件列表：")
    generated_files = sorted(Path(TARGET_DIR).glob("*.png"))
    for i, file in enumerate(generated_files, 1):
        size_info = "256x256" if file.name in BOSS_MONSTERS else "128x128"
        print(f"   {i:2d}. {file.name} ({size_info})")


if __name__ == "__main__":
    main()

