import "./global.css";
import type { AppProps } from 'next/app'
import Footer from "../components/Footer";
import Header from "../components/Header";
import { ThemeProvider, StyledEngineProvider } from '@mui/material/styles';
import { theme } from '../theme'

function MyApp({ Component, pageProps }: AppProps) {
  return <ThemeProvider theme={theme}>
    <StyledEngineProvider injectFirst>
    <Header />
      <Component {...pageProps} />
    <Footer />
    </StyledEngineProvider>
  </ThemeProvider>
}

export default MyApp