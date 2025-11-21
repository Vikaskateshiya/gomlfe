import { useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import { Panel, PanelGroup, PanelResizeHandle } from "react-resizable-panels";
import UploadComponent from "../../Components/UploadComponent";
import Transcribe from "../../Components/transcribe";
import MainLayout from "../../Components/Layouts/MainLayout";
import { useAppSelector } from "../../store/hooks";
import NotesPanel from "../../Components/NotesPanel/NotesPanel";

interface UploadAudioContentProps {
  file: File | null;
}

const UploadAudioContent: React.FC<UploadAudioContentProps> = ({ file }) => {
  const { showNotesPanel } = useAppSelector((state) => state.audioInfo);

  return (
    <div style={{ height: "calc(100vh - 80px)", overflow: "hidden" }}>
      {showNotesPanel ? (
        <PanelGroup direction="horizontal">
          <Panel defaultSize={50} minSize={30}>
            <div style={{ height: "100%", overflow: "auto" }}>
              <UploadComponent file={file} />
              <Transcribe />
            </div>
          </Panel>
          <PanelResizeHandle>
            <div
              style={{
                width: "4px",
                background: "#e0e0e0",
                cursor: "col-resize",
                height: "100%",
                transition: "background 0.2s",
              }}
              onMouseEnter={(e: React.MouseEvent<HTMLDivElement>) => {
                const target = e.target as HTMLDivElement;
                target.style.background = "#0066cc";
              }}
              onMouseLeave={(e: React.MouseEvent<HTMLDivElement>) => {
                const target = e.target as HTMLDivElement;
                target.style.background = "#e0e0e0";
              }}
            />
          </PanelResizeHandle>
          <Panel defaultSize={50} minSize={30}>
            <NotesPanel />
          </Panel>
        </PanelGroup>
      ) : (
        <div>
          <UploadComponent file={file} />
          <Transcribe />
        </div>
      )}
    </div>
  );
};

const UploadAudio = () => {
  const location = useLocation();
  const [file, setFile] = useState(location.state?.file || null);

  useEffect(() => {
    if (location.state?.file) {

      window.history.replaceState({}, document.title);
    }
  }, []);

  return (
    <MainLayout>
      <UploadAudioContent file={file} />
    </MainLayout>
  );
};

export default UploadAudio;