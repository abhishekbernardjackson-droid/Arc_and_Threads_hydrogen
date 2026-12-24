import {redirect} from 'react-router';

export async function loader() {
  return redirect('/', 301);
}

export default function AtelierRedirect() {
  return null;
}
