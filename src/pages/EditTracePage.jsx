import { translate } from '../lib/i18n.js'
import { useNavigate, useParams } from 'react-router-dom'
import { useTraces } from '../context/TraceContext'
import TraceForm from '../components/trace/TraceForm'
import './EditTracePage.css'

export default function EditTracePage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { traces, updateTrace, deleteTrace } = useTraces()
  const trace = traces.find((item) => item.id === id)

  if (!trace) {
    return (
      <div className="edit-trace-page">
        <p className="edit-trace-page__missing">{translate("未找到这条记录")}</p>
        <button type="button" className="edit-trace-page__link" onClick={() => navigate('/')}>{translate("返回首页")}</button>
      </div>
    )
  }

  const handleSave = (input) => {
    updateTrace(trace.id, input)
    navigate(-1)
  }

  const handleDelete = () => {
    deleteTrace(trace.id)
    navigate('/')
  }

  return (
    <div className="edit-trace-page">
      <TraceForm
        heading={translate("编辑记录")}
        initial={trace}
        onBack={() => navigate(-1)}
        onSubmit={handleSave}
        className="edit-trace-page__form"
      >
        <button type="button" className="edit-trace-page__delete" onClick={handleDelete}>{translate("删除记录")}</button>
      </TraceForm>
    </div>
  )
}
