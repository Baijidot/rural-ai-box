import { useState, useCallback } from 'react';

/**
 * 模拟 AI 流式输出的 Hook
 * @param {string} fullText - 完整文本
 * @param {number} speed - 每个字符的间隔毫秒数
 */
export function useStreamingText(fullText, speed = 30) {
  const [displayText, setDisplayText] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [isDone, setIsDone] = useState(false);

  const startStreaming = useCallback(() => {
    setDisplayText('');
    setIsStreaming(true);
    setIsDone(false);

    let index = 0;
    const timer = setInterval(() => {
      if (index < fullText.length) {
        // 每次输出 1-3 个字符，模拟更自然的效果
        const chunkSize = Math.floor(Math.random() * 3) + 1;
        const chunk = fullText.slice(index, index + chunkSize);
        setDisplayText((prev) => prev + chunk);
        index += chunkSize;
      } else {
        clearInterval(timer);
        setIsStreaming(false);
        setIsDone(true);
      }
    }, speed);

    return () => clearInterval(timer);
  }, [fullText, speed]);

  return { displayText, isStreaming, isDone, startStreaming };
}

/**
 * 模拟流式输出多段内容的 Hook
 * @param {Array<{title: string, content: string}>} sections - 分段内容
 * @param {number} charSpeed - 字符间隔
 * @param {number} sectionDelay - 段间延迟
 */
export function useStreamingSections(sections, charSpeed = 20, sectionDelay = 500) {
  const [displaySections, setDisplaySections] = useState([]);
  const [currentSectionIndex, setCurrentSectionIndex] = useState(-1);
  const [isStreaming, setIsStreaming] = useState(false);
  const [isDone, setIsDone] = useState(false);

  const startStreaming = useCallback(() => {
    setDisplaySections([]);
    setCurrentSectionIndex(-1);
    setIsStreaming(true);
    setIsDone(false);

    let sectionIdx = 0;
    let charIdx = 0;
    let currentContent = '';

    const timer = setInterval(() => {
      if (sectionIdx >= sections.length) {
        clearInterval(timer);
        setIsStreaming(false);
        setIsDone(true);
        return;
      }

      const section = sections[sectionIdx];

      if (charIdx === 0) {
        setCurrentSectionIndex(sectionIdx);
      }

      if (charIdx < section.content.length) {
        const chunkSize = Math.floor(Math.random() * 3) + 1;
        currentContent += section.content.slice(charIdx, charIdx + chunkSize);
        charIdx += chunkSize;

        setDisplaySections((prev) => {
          const newSections = [...prev];
          const existingIdx = newSections.findIndex((s) => s.title === section.title);
          if (existingIdx >= 0) {
            newSections[existingIdx] = { ...section, content: currentContent };
          } else {
            newSections.push({ ...section, content: currentContent });
          }
          return newSections;
        });
      } else {
        sectionIdx++;
        charIdx = 0;
        currentContent = '';
        // 段间延迟通过跳过一些 tick 实现
        const delayTicks = Math.floor(sectionDelay / charSpeed);
        let skipCount = 0;
        const skipTimer = setInterval(() => {
          skipCount++;
          if (skipCount >= delayTicks) {
            clearInterval(skipTimer);
          }
        }, charSpeed);
      }
    }, charSpeed);

    return () => clearInterval(timer);
  }, [sections, charSpeed, sectionDelay]);

  return { displaySections, currentSectionIndex, isStreaming, isDone, startStreaming };
}
